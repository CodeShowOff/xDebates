import { z } from "zod";
import { createRouter, authedQuery } from "../core/middleware";
import { getDb } from "../queries/connection";
import { notifications, users } from "@db/schema";
import { eq, desc, and, sql, getTableColumns } from "drizzle-orm";

const idSchema = z.number().int().positive();

export const notificationRouter = createRouter({
  // Get user's notifications
  list: authedQuery
    .input(
      z
        .object({
          unreadOnly: z.boolean().default(false),
          limit: z.number().int().min(1).max(50).default(20),
          offset: z.number().int().min(0).default(0),
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const db = getDb();
      const userId = ctx.user.id;
      const { unreadOnly = false, limit = 20, offset = 0 } = input ?? {};

      const conditions = [eq(notifications.recipientId, userId)];
      if (unreadOnly) conditions.push(eq(notifications.isRead, false));

      const whereClause =
        conditions.length > 1 ? and(...conditions) : conditions[0];

      const items = await db
        .select({
          ...getTableColumns(notifications),
          senderUsername: users.username,
        })
        .from(notifications)
        .leftJoin(users, eq(notifications.senderId, users.id))
        .where(whereClause)
        .orderBy(desc(notifications.createdAt))
        .limit(limit)
        .offset(offset);

      const [{ count: unreadCount }] = await db
        .select({ count: sql<number>`count(*)` })
        .from(notifications)
        .where(
          and(
            eq(notifications.recipientId, userId),
            eq(notifications.isRead, false)
          )
        );

      return { items, unreadCount };
    }),

  // Mark as read
  markAsRead: authedQuery
    .input(z.object({ id: idSchema }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      await db
        .update(notifications)
        .set({ isRead: true })
        .where(and(eq(notifications.id, input.id), eq(notifications.recipientId, ctx.user.id)));
      return { success: true };
    }),

  // Mark all as read
  markAllRead: authedQuery.mutation(async ({ ctx }) => {
    const db = getDb();
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.recipientId, ctx.user.id));
    return { success: true };
  }),
});
