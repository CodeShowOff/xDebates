import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";
import type { Context } from "hono";
import type { PublicUser } from "../services/auth-service";

export type TrpcContext = {
  req: Request;
  resHeaders: Headers;
  user?: PublicUser;
  ip: string;
};

export async function createContext(
  opts: FetchCreateContextFnOptions,
  c?: Context
): Promise<TrpcContext> {
  const realIp = c?.req.header("x-real-ip");
  const forwardedFor = c?.req.header("x-forwarded-for");
  const ip =
    realIp || (forwardedFor ? forwardedFor.split(",")[0].trim() : "unknown_ip");

  const ctx: TrpcContext = {
    req: opts.req,
    resHeaders: opts.resHeaders,
    ip,
  };

  if (c) {
    const user = c.get("user") as PublicUser | undefined;
    if (user) {
      ctx.user = user;
    }
  }

  return ctx;
}
