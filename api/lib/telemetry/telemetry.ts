import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { NodeSDK } from "@opentelemetry/sdk-node";
import { logger } from "./logger";

let sdk: NodeSDK | undefined;
let shuttingDown = false;

/**
 * OpenTelemetry is opt-in locally and enabled in Kubernetes through the OTLP
 * endpoint. Keeping it disabled without an endpoint avoids a background
 * exporter in unit tests and local scripts.
 */
export function startTelemetry(serviceName: string) {
  if (sdk || process.env.NODE_ENV === "test") return;
  const endpoint = process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT?.trim();
  if (!endpoint) return;
  sdk = new NodeSDK({
    serviceName,
    traceExporter: new OTLPTraceExporter({ url: endpoint }),
    instrumentations: [getNodeAutoInstrumentations()],
  });
  sdk.start();
  const shutdown = () => {
    if (shuttingDown || !sdk) return;
    shuttingDown = true;
    void sdk.shutdown().catch(error => {
      logger.error({ error }, "OpenTelemetry shutdown failed:");
    });
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}
