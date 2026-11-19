import { and, asc, desc, eq, gte, sql } from "drizzle-orm";
import { argumentsTable, debates, users } from "@db/schema";
import { getDb } from "../../queries/connection";

export const leaderboardCategories = ["top_debaters", "rising_stars"] as const;
export const leaderboardPeriods = ["weekly", "monthly", "all_time"] as const;

export type LeaderboardCategory = (typeof leaderboardCategories)[number];
export type LeaderboardPeriod = (typeof leaderboardPeriods)[number];

function periodStart(period: LeaderboardPeriod, now = new Date()): Date | undefined {
  if (period === "all_time") return undefined;

  const start = new Date(now);
  start.setUTCHours(0, 0, 0, 0);
  if (period === "weekly") {
    start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7));
  } else {
    start.setUTCDate(1);
  }
  return start;
}

export async function getLiveLeaderboard(input: {
  category: LeaderboardCategory;
  period: LeaderboardPeriod;
  limit: number;
}) {
  const db = getDb();
  const start = periodStart(input.period);
  const whereClause = start
    ? and(
        eq(argumentsTable.moderationStatus, "approved"),
        eq(users.isActive, true),
        gte(argumentsTable.createdAt, start)
      )
    : and(
        eq(argumentsTable.moderationStatus, "approved"),
        eq(users.isActive, true)
      );

  const contributionsSql = sql<number>`CAST(COUNT(${argumentsTable.id}) AS SIGNED)`;

  const results = await db
    .select({
      userId: users.id,
      username: users.username,
      displayName: sql<string | null>`IF(${users.isActive} = false, 'xDebates User', ${users.displayName})`,
      avatarUrl: users.avatarUrl,
      contributions: contributionsSql.mapWith(Number),
    })
    .from(argumentsTable)
    .innerJoin(users, eq(argumentsTable.authorId, users.id))
    .where(whereClause)
    .groupBy(users.id, users.username, users.isActive, users.displayName, users.avatarUrl)
    .having(sql`${contributionsSql} > 0`)
    .orderBy(desc(contributionsSql), asc(users.displayName))
    .limit(input.limit);

  return results.map((row, index) => ({
    userId: row.userId,
    username: row.username,
    displayName: row.displayName,
    avatarUrl: row.avatarUrl,
    category: input.category,
    period: input.period,
    score: row.contributions,
    metricValue: row.contributions,
    metricLabel: "contribs",
    contributions: row.contributions,
    rank: index + 1,
  }));
}

export async function getProfileMetrics(userId: number) {
  const db = getDb();
  const [createdDebatesResult, argCounts] = await Promise.all([
    db
      .select({ count: sql<number>`CAST(COUNT(${debates.id}) AS SIGNED)`.mapWith(Number) })
      .from(debates)
      .where(and(eq(debates.creatorId, userId), eq(debates.moderationStatus, "approved"))),
    db
      .select({
        side: argumentsTable.side,
        count: sql<number>`CAST(COUNT(${argumentsTable.id}) AS SIGNED)`.mapWith(Number),
      })
      .from(argumentsTable)
      .where(
        and(
          eq(argumentsTable.authorId, userId),
          eq(argumentsTable.moderationStatus, "approved")
        )
      )
      .groupBy(argumentsTable.side),
  ]);

  let forArguments = 0;
  let againstArguments = 0;
  for (const row of argCounts) {
    if (row.side === "for") forArguments += row.count;
    else if (row.side === "against") againstArguments += row.count;
  }

  return {
    totalDebates: createdDebatesResult[0]?.count ?? 0,
    totalArguments: forArguments + againstArguments,
    forArguments,
    againstArguments,
    totalContributions: forArguments + againstArguments,
  };
}
