import { startTelemetry } from "./lib/telemetry/telemetry";

startTelemetry("xdebates-api");
await import("./core/boot");
