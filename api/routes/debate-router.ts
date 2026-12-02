import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { and, desc, eq, inArray } from "drizzle-orm";
import { decodeDebateId, encodeDebateId } from "@contracts/debate-id";
import { createDebateInputSchema } from "@contracts/debate-inputs";
import { createRouter, publicQuery, authedQuery } from "../core/middleware";
import { getReadDb } from "../queries/connection";
import {
  findDebateById,
  insertDebate,
  listPublicDebates,
} from "../queries/debates";
import { debateParticipants, debates } from "@db/schema";

const publicVisibleDebate = and(
  eq(debates.moderationStatus, "approved"),
  eq(debates.visibility, "PUBLIC")
);

export const debateRouter = createRouter({
  homepage: publicQuery
    .input(
      z
        .object({
          sortBy: z.enum(["newest", "popular", "trending"]).default("trending"),
          limit: z.number().int().min(1).max(20).default(6),
        })
        .optional()
    )
    .query(async ({ input }) => {
      const { sortBy = "trending", limit = 6 } = input ?? {};
      const db = getReadDb();

      const orderBy =
        sortBy === "popular"
          ? [desc(debates.viewsCount)]
          : sortBy === "trending"
            ? [desc(debates.argumentsCount), desc(debates.createdAt)]
            : [desc(debates.createdAt)];

      const items = await db
        .select({
          id: debates.id,
          category: debates.category,
          status: debates.status,
          title: debates.title,
          description: debates.description,
          viewsCount: debates.viewsCount,
          argumentsCount: debates.argumentsCount,
          participantsCount: debates.participantsCount,
          visibility: debates.visibility,
        })
        .from(debates)
        .where(publicVisibleDebate)
        .orderBy(...orderBy)
        .limit(limit);

      return { items };
    }),

  list: publicQuery
    .input(
      z
        .object({
          limit: z.number().int().min(1).max(50).default(30),
        })
        .optional()
    )
    .query(({ input }) => listPublicDebates(input?.limit ?? 30)),

  getByKey: publicQuery
    .input(z.object({ debateKey: z.string().trim().min(1) }))
    .query(async ({ input }) => {
      const numericId = /^\d+$/.test(input.debateKey)
        ? Number(input.debateKey)
        : decodeDebateId(input.debateKey);

      if (!numericId) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid debate ID" });
      }

      const debate = await findDebateById(numericId);
      if (!debate) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Debate not found" });
      }
      return debate;
    }),

  create: authedQuery
    .input(createDebateInputSchema)
    .mutation(async ({ ctx, input }) => {
      const debate = await insertDebate(ctx.user.id, input);
      if (!debate) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create debate",
        });
      }
      return {
        ...debate,
        debateKey: encodeDebateId(debate.id),
      };
    }),

  myCreatedDebates: authedQuery.query(async ({ ctx }) => {
    const db = getReadDb();
    const records = await db
      .select({ debate: debates })
      .from(debates)
      .where(eq(debates.creatorId, ctx.user.id))
      .orderBy(desc(debates.createdAt));

    return records.map((r) => ({
      debate: r.debate,
      connectionReason: "Created by me",
      role: "HOST",
      status: "JOINED",
    }));
  }),

  myParticipatingDebates: authedQuery.query(async ({ ctx }) => {
    const db = getReadDb();
    const records = await db
      .select({
        debate: debates,
        role: debateParticipants.role,
        status: debateParticipants.status,
      })
      .from(debateParticipants)
      .innerJoin(debates, eq(debates.id, debateParticipants.debateId))
      .where(
        and(
          eq(debateParticipants.userId, ctx.user.id),
          inArray(debateParticipants.status, ["JOINED", "REQUESTED"])
        )
      )
      .orderBy(desc(debateParticipants.createdAt));

    return records.map((r) => ({
      debate: r.debate,
      role: r.role,
      status: r.status,
      connectionReason: r.status === "REQUESTED" ? "Pending Request" : "Participant",
    }));
  }),

  myInvitations: authedQuery.query(async ({ ctx }) => {
    const db = getReadDb();
    const records = await db
      .select({
        debate: debates,
        role: debateParticipants.role,
        status: debateParticipants.status,
      })
      .from(debateParticipants)
      .innerJoin(debates, eq(debates.id, debateParticipants.debateId))
      .where(
        and(
          eq(debateParticipants.userId, ctx.user.id),
          eq(debateParticipants.status, "INVITED")
        )
      )
      .orderBy(desc(debateParticipants.createdAt));

    return records.map((r) => ({
      debate: r.debate,
      role: r.role,
      status: r.status,
      connectionReason: "Invited as Participant",
    }));
  }),
});
