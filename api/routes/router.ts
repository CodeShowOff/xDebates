import { authRouter } from "./auth-router";
import { debateRouter } from "./debate-router";
import { argumentRouter } from "./argument-router";
import { leaderboardRouter } from "./leaderboard-router";
import { userRouter } from "./user-router";
import { notificationRouter } from "./notification-router";
import { createRouter, publicQuery } from "../core/middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  debate: debateRouter,
  argument: argumentRouter,
  leaderboard: leaderboardRouter,
  user: userRouter,
  notification: notificationRouter,
});

export type AppRouter = typeof appRouter;
