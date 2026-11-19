import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { and, desc, eq, inArray, like, sql } from "drizzle-orm";
import { createRouter, publicQuery, authedQuery } from "../core/middleware";
import { getDb } from "../queries/connection";
import { argumentsTable, badges, debates, follows, userBadges, users } from "@db/schema";
import { getProfileMetrics } from "../services/community/community-metrics";
import { escapeLikePattern } from "../lib/core/sql";

const idSchema = z.number().int().positive();

export const userRouter = createRouter({
  getProfile: publicQuery
    .input(z.object({ username: z.string().trim().min(1).optional() }))
    .query(async ({ ctx, input }) => {
      const db = getDb();

      let condition;
      if (input.username) {
        condition = eq(users.username, input.username);
      } else if (ctx.user?.id) {
        condition = eq(users.id, ctx.user.id);
      } else {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "You must be logged in to view your profile.",
        });
      }

      const [user] = await db
        .select({
          id: users.id,
          username: users.username,
          displayName: sql<string>`IF(${users.isActive} = false, 'xDebates User', ${users.displayName})`,
          avatarUrl: users.avatarUrl,
          bio: users.bio,
          role: users.role,
          overallReputation: users.overallReputation,
          followersCount: users.followersCount,
          followingCount: users.followingCount,
          createdAt: users.createdAt,
        })
        .from(users)
        .where(and(condition, eq(users.isActive, true)))
        .limit(1);
      if (!user) return null;

      const [badgesCountResult, metrics] = await Promise.all([
        db
          .select({ count: sql<number>`count(*)` })
          .from(userBadges)
          .where(eq(userBadges.userId, user.id)),
        getProfileMetrics(user.id),
      ]);

      const badgesCount = badgesCountResult[0]?.count ?? 0;

      return {
        ...user,
        ...metrics,
        badgesCount,
      };
    }),

  me: authedQuery.query(async ({ ctx }) => {
    const [user] = await getDb()
      .select({
        id: users.id,
        username: users.username,
        displayName: sql<string>`IF(${users.isActive} = false, 'xDebates User', ${users.displayName})`,
        email: users.email,
        avatarUrl: sql<string | null>`IF(${users.isActive} = false, NULL, ${users.avatarUrl})`,
        bio: users.bio,
        role: users.role,
        overallReputation: users.overallReputation,
        followersCount: users.followersCount,
        followingCount: users.followingCount,
      })
      .from(users)
      .where(eq(users.id, ctx.user.id))
      .limit(1);
    return user ?? null;
  }),

  updateProfile: authedQuery
    .input(
      z.object({
        displayName: z.string().trim().min(1).max(100).optional(),
        bio: z.string().trim().max(500).optional(),
        avatarUrl: z.union([z.string().url().max(2048), z.literal("")]).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await getDb()
        .update(users)
        .set({
          ...(input.displayName !== undefined ? { displayName: input.displayName } : {}),
          ...(input.bio !== undefined ? { bio: input.bio } : {}),
          ...(input.avatarUrl !== undefined ? { avatarUrl: input.avatarUrl || null } : {}),
        })
        .where(eq(users.id, ctx.user.id));
      return { success: true };
    }),

  toggleFollow: authedQuery
    .input(z.object({ userId: idSchema }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.id === input.userId) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "You cannot follow yourself." });
      }

      return getDb().transaction(async (tx) => {
        const lockedUsers = await tx
          .select({ id: users.id, isActive: users.isActive })
          .from(users)
          .where(inArray(users.id, [ctx.user.id, input.userId]))
          .for("update");
        const target = lockedUsers.find((user) => user.id === input.userId);
        if (!target || !target.isActive) {
          throw new TRPCError({ code: "NOT_FOUND", message: "User not found." });
        }

        const [existing] = await tx
          .select({ id: follows.id })
          .from(follows)
          .where(and(eq(follows.followerId, ctx.user.id), eq(follows.followingId, input.userId)))
          .limit(1);

        if (existing) {
          await tx.delete(follows).where(eq(follows.id, existing.id));
          await tx
            .update(users)
            .set({ followersCount: sql`GREATEST(0, followers_count - 1)` })
            .where(eq(users.id, input.userId));
          await tx
            .update(users)
            .set({ followingCount: sql`GREATEST(0, following_count - 1)` })
            .where(eq(users.id, ctx.user.id));
          return { action: "unfollowed" as const };
        }

        await tx.insert(follows).values({ followerId: ctx.user.id, followingId: input.userId });
        await tx
          .update(users)
          .set({ followersCount: sql`followers_count + 1` })
          .where(eq(users.id, input.userId));
        await tx
          .update(users)
          .set({ followingCount: sql`following_count + 1` })
          .where(eq(users.id, ctx.user.id));
        return { action: "followed" as const };
      });
    }),

  isFollowing: authedQuery
    .input(z.object({ userId: idSchema }))
    .query(async ({ ctx, input }) => {
      const [follow] = await getDb()
        .select({ id: follows.id })
        .from(follows)
        .where(and(eq(follows.followerId, ctx.user.id), eq(follows.followingId, input.userId)))
        .limit(1);
      return Boolean(follow);
    }),

  getFollowers: authedQuery
    .input(
      z.object({
        limit: z.number().min(1).max(50).default(20),
        cursor: z.number().nullish(),
      })
    )
    .query(async ({ ctx, input }) => {
      const { limit, cursor } = input;
      const followers = await getDb()
        .select({
          id: follows.id,
          userId: users.id,
          username: users.username,
          displayName: sql<string>`IF(${users.isActive} = false, 'xDebates User', ${users.displayName})`,
          avatarUrl: sql<string | null>`IF(${users.isActive} = false, NULL, ${users.avatarUrl})`,
          bio: users.bio,
          createdAt: follows.createdAt,
        })
        .from(follows)
        .innerJoin(users, eq(follows.followerId, users.id))
        .where(
          and(
            eq(follows.followingId, ctx.user.id),
            cursor ? sql`${follows.id} < ${cursor}` : undefined
          )
        )
        .orderBy(desc(follows.id))
        .limit(limit + 1);

      let nextCursor: typeof cursor = undefined;
      if (followers.length > limit) {
        const nextItem = followers.pop();
        nextCursor = nextItem!.id;
      }

      return { items: followers, nextCursor };
    }),

  getFollowing: authedQuery
    .input(
      z.object({
        limit: z.number().min(1).max(50).default(20),
        cursor: z.number().nullish(),
      })
    )
    .query(async ({ ctx, input }) => {
      const { limit, cursor } = input;
      const following = await getDb()
        .select({
          id: follows.id,
          userId: users.id,
          username: users.username,
          displayName: sql<string>`IF(${users.isActive} = false, 'xDebates User', ${users.displayName})`,
          avatarUrl: sql<string | null>`IF(${users.isActive} = false, NULL, ${users.avatarUrl})`,
          bio: users.bio,
          createdAt: follows.createdAt,
        })
        .from(follows)
        .innerJoin(users, eq(follows.followingId, users.id))
        .where(
          and(
            eq(follows.followerId, ctx.user.id),
            cursor ? sql`${follows.id} < ${cursor}` : undefined
          )
        )
        .orderBy(desc(follows.id))
        .limit(limit + 1);

      let nextCursor: typeof cursor = undefined;
      if (following.length > limit) {
        const nextItem = following.pop();
        nextCursor = nextItem!.id;
      }

      return { items: following, nextCursor };
    }),

  search: authedQuery
    .input(z.object({ query: z.string().trim().min(1).max(100) }))
    .query(async ({ input }) => {
      const db = getDb();
      return db
        .select({
          id: users.id,
          username: users.username,
          displayName: sql<string>`IF(${users.isActive} = false, 'xDebates User', ${users.displayName})`,
          avatarUrl: users.avatarUrl,
        })
        .from(users)
        .where(
          and(
            eq(users.isActive, true),
            like(users.username, `${escapeLikePattern(input.query)}%`)
          )
        )
        .limit(10);
    }),

  getUserArguments: publicQuery
    .input(
      z.object({
        userId: idSchema,
        limit: z.number().min(1).max(50).default(20),
        cursor: z.number().nullish(),
      })
    )
    .query(async ({ input }) => {
      const { userId, limit, cursor } = input;
      const db = getDb();

      const argumentsList = await db
        .select({
          id: argumentsTable.id,
          debateId: argumentsTable.debateId,
          side: argumentsTable.side,
          title: argumentsTable.title,
          createdAt: argumentsTable.createdAt,
        })
        .from(argumentsTable)
        .innerJoin(debates, eq(argumentsTable.debateId, debates.id))
        .where(
          and(
            eq(argumentsTable.authorId, userId),
            eq(argumentsTable.moderationStatus, "approved"),
            eq(debates.visibility, "PUBLIC"),
            cursor ? sql`${argumentsTable.id} < ${cursor}` : undefined
          )
        )
        .orderBy(desc(argumentsTable.id))
        .limit(limit + 1);

      let nextCursor: typeof cursor = undefined;
      if (argumentsList.length > limit) {
        const nextItem = argumentsList.pop();
        nextCursor = nextItem!.id;
      }

      const debateIds = [...new Set(argumentsList.map((argument) => argument.debateId))];
      const debateRows =
        debateIds.length === 0
          ? []
          : await db
              .select({ id: debates.id, title: debates.title })
              .from(debates)
              .where(and(inArray(debates.id, debateIds), eq(debates.moderationStatus, "approved")));
      const debateTitles = new Map(debateRows.map((debate) => [debate.id, debate.title]));

      return {
        items: argumentsList.map((argument) => ({
          ...argument,
          debateTitle: debateTitles.get(argument.debateId) ?? "Unavailable Debate",
        })),
        nextCursor,
      };
    }),

  getUserBadges: publicQuery
    .input(z.object({ userId: idSchema }))
    .query(async ({ input }) => {
      const db = getDb();
      return db
        .select({
          id: badges.id,
          name: badges.name,
          description: badges.description,
          icon: badges.icon,
          category: badges.category,
          earnedAt: userBadges.earnedAt,
        })
        .from(userBadges)
        .innerJoin(badges, eq(userBadges.badgeId, badges.id))
        .where(eq(userBadges.userId, input.userId));
    }),
});
