import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { sql } from "drizzle-orm";
import { getDb } from "../../queries/connection";
import { renderPrometheusMetrics } from "../telemetry/metrics";
import { logger } from "../telemetry/logger";

export type Readiness = {
  ready: boolean;
  checks: Record<string, boolean>;
};

export async function databaseReadiness(): Promise<Readiness> {
  try {
    await getDb().execute(sql`SELECT 1`);
    return { ready: true, checks: { database: true } };
  } catch {
    return { ready: false, checks: { database: false } };
  }
}

export function metricsAuthorized(authorization: string | undefined) {
  const token = process.env.METRICS_TOKEN?.trim();
  return !token || authorization === `Bearer ${token}`;
}

export function healthPort() {
  const configured = Number(process.env.HEALTH_PORT ?? 3_001);
  return Number.isInteger(configured) && configured > 0 && configured <= 65_535
    ? configured
    : 3_001;
}

export function startRoleHealthServer(
  role: string,
  readiness: () => Promise<Readiness>
) {
  const app = new Hono();
  app.get("/healthz/live", c => c.json({ ok: true, role }));
  app.get("/healthz/ready", async c => {
    const result = await readiness();
    return c.json({ role, ...result }, result.ready ? 200 : 503);
  });
  app.get("/metrics", c => {
    if (!metricsAuthorized(c.req.header("authorization"))) {
      return c.text("Unauthorized", 401);
    }
    c.header("Content-Type", "text/plain; version=0.0.4; charset=utf-8");
    return c.body(renderPrometheusMetrics());
  });
  const port = healthPort();
  return serve({ fetch: app.fetch, port, hostname: "127.0.0.1" }, () => {
    logger.info(`${role} health server listening on http://127.0.0.1:${port}`);
  });
}
