import { ErrorMessages } from "@contracts/constants";
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { TrpcContext } from "./context";
import { checkRateLimit } from "../lib/redis/rate-limit";

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
});

export const createRouter = t.router;

const rateLimitMiddleware = t.middleware(async (opts) => {
  const { ctx, type, next } = opts;
  const isQuery = type === "query";
  const user = ctx.user;

  let identifier: string;
  let limit: number;

  if (user?.id) {
    identifier = `user:${user.id}:${type}`;
    limit = isQuery ? 200 : 10;
  } else {
    identifier = `ip:${ctx.ip}:${type}`;
    limit = isQuery ? 40 : 5;
  }

  const { allowed } = await checkRateLimit(identifier, limit, 10);

  if (!allowed) {
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: "Rate limit exceeded. Please try again later.",
    });
  }

  return next({ ctx });
});

export const publicQuery = t.procedure.use(rateLimitMiddleware);

const requireAuth = t.middleware(async (opts) => {
  const { ctx, next } = opts;

  if (!ctx.user) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: ErrorMessages.unauthenticated,
    });
  }

  return next({ ctx: { ...ctx, user: ctx.user } });
});

function requireRole(role: string) {
  return t.middleware(async (opts) => {
    const { ctx, next } = opts;

    if (!ctx.user || ctx.user.role !== role) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: ErrorMessages.insufficientRole,
      });
    }

    return next({ ctx: { ...ctx, user: ctx.user } });
  });
}

export const authedQuery = publicQuery.use(requireAuth);
export const adminQuery = authedQuery.use(requireRole("admin"));
