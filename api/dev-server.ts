import { serve } from "@hono/node-server";
import app from "./core/boot";
import { databaseReadiness, startRoleHealthServer } from "./lib/core/health";
import { startTelemetry } from "./lib/telemetry/telemetry";
import { logger } from "./lib/telemetry/logger";

startTelemetry("xdebates-api-dev");

const configuredPort = Number(process.env.DEV_API_PORT ?? 3005);
const port =
  Number.isInteger(configuredPort) && configuredPort > 0 && configuredPort <= 65_535
    ? configuredPort
    : 3005;

serve({ fetch: app.fetch, hostname: "0.0.0.0", port }, () => {
  logger.info(`Development API listening on http://0.0.0.0:${port}/`);
});
startRoleHealthServer("api", databaseReadiness);
