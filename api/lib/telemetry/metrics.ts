type MetricLabels = Record<string, string | number | boolean | null | undefined>;

type MetricSample = {
  name: string;
  labels: Record<string, string>;
  value: number;
};

const counters = new Map<string, MetricSample>();
const gauges = new Map<string, MetricSample>();
const durationBuckets = [25, 50, 100, 250, 500, 1_000, 2_500, 5_000] as const;
const durationCounts = new Map<string, number>();
const durationSums = new Map<string, number>();

function normalizedLabels(labels: MetricLabels = {}) {
  return Object.fromEntries(
    Object.entries(labels)
      .filter(([, value]) => value !== undefined && value !== null)
      .map(([key, value]) => [
        key.replace(/[^a-zA-Z0-9_]/g, "_"),
        String(value),
      ])
      .sort(([left], [right]) => left.localeCompare(right))
  );
}

function metricKey(name: string, labels: Record<string, string>) {
  return `${name}:${JSON.stringify(labels)}`;
}

function prometheusLabels(labels: Record<string, string>) {
  const entries = Object.entries(labels);
  if (entries.length === 0) return "";
  return `{${entries
    .map(([key, value]) => `${key}="${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`)
    .join(",")}}`;
}

function upsert(
  store: Map<string, MetricSample>,
  name: string,
  labels: MetricLabels,
  value: number,
  mode: "add" | "set"
) {
  const normalized = normalizedLabels(labels);
  const key = metricKey(name, normalized);
  const current = store.get(key);
  const next = mode === "add" ? (current?.value ?? 0) + value : value;
  store.set(key, { name, labels: normalized, value: next });
}

export function incrementMetric(
  name: string,
  labels: MetricLabels = {},
  value = 1
) {
  upsert(counters, name, labels, value, "add");
}

export function setMetric(name: string, value: number, labels: MetricLabels = {}) {
  upsert(gauges, name, labels, value, "set");
}

export function observeDuration(
  name: string,
  milliseconds: number,
  labels: MetricLabels = {}
) {
  const normalized = normalizedLabels(labels);
  const baseKey = metricKey(name, normalized);
  durationCounts.set(baseKey, (durationCounts.get(baseKey) ?? 0) + 1);
  durationSums.set(baseKey, (durationSums.get(baseKey) ?? 0) + milliseconds / 1_000);
  for (const bucket of durationBuckets) {
    if (milliseconds <= bucket) {
      const bucketLabels = { ...normalized, le: String(bucket / 1_000) };
      upsert(gauges, `${name}_bucket`, bucketLabels, 1, "add");
    }
  }
  const infiniteLabels = { ...normalized, le: "+Inf" };
  upsert(gauges, `${name}_bucket`, infiniteLabels, 1, "add");
}

export function recordHttpMetric(
  method: string,
  path: string,
  status: number,
  durationMs: number
) {
  const labels = { method, path, status };
  incrementMetric("xdebates_http_requests_total", labels);
  observeDuration("xdebates_http_request_duration_seconds", durationMs, {
    method,
    path,
  });
}

export function renderPrometheusMetrics() {
  const lines = [
    "# HELP xdebates_http_requests_total Total HTTP requests handled by this pod.",
    "# TYPE xdebates_http_requests_total counter",
    "# HELP xdebates_http_request_duration_seconds HTTP request duration in seconds.",
    "# TYPE xdebates_http_request_duration_seconds histogram",
  ];
  for (const sample of counters.values()) {
    lines.push(`${sample.name}${prometheusLabels(sample.labels)} ${sample.value}`);
  }
  for (const sample of gauges.values()) {
    lines.push(`${sample.name}${prometheusLabels(sample.labels)} ${sample.value}`);
  }
  for (const [key, count] of durationCounts) {
    const separator = key.indexOf(":");
    const name = key.slice(0, separator);
    const labels = JSON.parse(key.slice(separator + 1)) as Record<string, string>;
    lines.push(`${name}_count${prometheusLabels(labels)} ${count}`);
    lines.push(
      `${name}_sum${prometheusLabels(labels)} ${durationSums.get(key) ?? 0}`
    );
  }
  return `${lines.join("\n")}\n`;
}
