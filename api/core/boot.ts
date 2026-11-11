import { Hono } from "hono";
import { getCookie } from "hono/cookie";
import { logger as honoLogger } from "hono/logger";
import { bodyLimit } from "hono/body-limit";
import type { HttpBindings } from "@hono/node-server";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { Session } from "@contracts/constants";
import { appRouter } from "../routes/router";
import { createContext } from "./context";
import { env } from "../lib/core/env";
import { databaseReadiness, startRoleHealthServer } from "../lib/core/health";
import { recordHttpMetric } from "../lib/telemetry/metrics";
import { logger } from "../lib/telemetry/logger";
import { findUserById } from "../queries/users";
import {
  sanitizeUser,
  verifyAuthToken,
  type PublicUser,
} from "../services/auth-service";
import { deviceMiddleware } from "./middlewares/device";
import { csrfMiddleware } from "./middlewares/csrf";

const app = new Hono<{
  Bindings: HttpBindings;
  Variables: { user: PublicUser; deviceId: string };
}>();

if (!env.isProduction) {
  app.use(honoLogger());
}
app.use(bodyLimit({ maxSize: 1024 * 1024 }));
app.use("*", async (c, next) => {
  const startedAt = Date.now();
  await next();
  recordHttpMetric(c.req.method, c.req.path, c.res.status, Date.now() - startedAt);
});
app.get("/healthz/live", (c) => c.json({ ok: true, role: "api" }));
app.get("/healthz/ready", async (c) => {
  const readiness = await databaseReadiness();
  return c.json({ role: "api", ...readiness }, readiness.ready ? 200 : 503);
});
app.use("/api/*", async (c, next) => {
  await next();
  c.header("Cache-Control", "private, no-store");
});

app.use("*", deviceMiddleware);
app.use("/api/trpc/*", csrfMiddleware);

app.use("/api/trpc/*", async (c, next) => {
  const authHeader = c.req.header("authorization");
  const bearerToken = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : undefined;
  const cookieToken = getCookie(c, Session.cookieName);
  const token = bearerToken || cookieToken;

  if (token) {
    try {
      const payload = await verifyAuthToken(token);
      if (payload) {
        const numericId = Number(payload.sub);
        if (Number.isInteger(numericId) && numericId > 0) {
          const user = await findUserById(numericId);
          if (user && user.isActive) {
            c.set("user", sanitizeUser(user));
          }
        }
      }
    } catch (err) {
      logger.error({ err }, "JWT auth verification error:");
    }
  }
  await next();
});

app.use("/api/trpc/*", async (c) => {
  return fetchRequestHandler({
    endpoint: "/api/trpc",
    req: c.req.raw,
    router: appRouter,
    createContext: (opts) => createContext(opts, c),
  });
});

app.all("/api/*", (c) => c.json({ error: "Not Found" }, 404));

export default app;

if (env.isProduction) {
  const { serve } = await import("@hono/node-server");
  const { serveStaticFiles } = await import("../lib/core/vite");
  serveStaticFiles(app);

  const configuredPort = Number(process.env.PORT ?? 3000);
  const port =
    Number.isInteger(configuredPort) &&
    configuredPort > 0 &&
    configuredPort <= 65535
      ? configuredPort
      : 3000;
  serve({ fetch: app.fetch, port }, () => {
    logger.info(`xDebates server running on http://localhost:${port}/`);
  });
  startRoleHealthServer("api", databaseReadiness);
}
