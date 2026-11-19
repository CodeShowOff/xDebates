import { z } from "zod";
import {
  getLiveLeaderboard,
  leaderboardCategories,
  leaderboardPeriods,
} from "../services/community/community-metrics";
import { createRouter, publicQuery } from "../core/middleware";

export const leaderboardRouter = createRouter({
  list: publicQuery
    .input(
      z.object({
        category: z.enum(leaderboardCategories).default("top_debaters"),
        period: z.enum(leaderboardPeriods).default("all_time"),
        limit: z.number().int().min(1).max(100).default(20),
      }),
    )
    .query(({ input }) => getLiveLeaderboard(input)),

  topUsers: publicQuery
    .input(z.object({ limit: z.number().int().min(1).max(50).default(10) }).optional())
    .query(async ({ input }) => {
      const entries = await getLiveLeaderboard({
        category: "top_debaters",
        period: "all_time",
        limit: input?.limit ?? 10,
      });
      return entries.map((entry) => ({
        userId: entry.userId,
        username: entry.username,
        displayName: entry.displayName,
        avatarUrl: entry.avatarUrl,
        totalContributions: entry.contributions,
      }));
    }),
});
