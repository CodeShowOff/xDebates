import { drizzle } from "drizzle-orm/mysql2";
import { createPool, type Pool } from "mysql2/promise";
import { env } from "../lib/core/env";
import * as schema from "@db/schema";
import * as relations from "@db/relations";
import { incrementMetric, setMetric } from "../lib/telemetry/metrics";

const fullSchema = { ...schema, ...relations };

type Database = ReturnType<typeof drizzle<typeof fullSchema, Pool>>;

let primaryPool: Pool | undefined;
let readPool: Pool | undefined;
let instance: Database | undefined;
let readInstance: Database | undefined;

function poolSize(value: number, fallback: number) {
  return Number.isInteger(value) && value > 0 ? value : fallback;
}

function pool(url: string, connectionLimit: number, role: "writer" | "reader") {
  let uri = url;
  try {
    const parsed = new URL(url);
    if (parsed.searchParams.has("ssl-mode")) {
      parsed.searchParams.delete("ssl-mode");
      uri = parsed.toString();
    }
  } catch {
    // Ignore URL parsing errors and pass it as is
  }

  const client = createPool({
    uri,
    connectionLimit,
    maxIdle: connectionLimit,
    idleTimeout: 60_000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    waitForConnections: true,
    queueLimit: 0,
  });
  const updatePoolMetrics = () => {
    const internal = client.pool as unknown as {
      _allConnections?: { length: number };
      _freeConnections?: { length: number };
      _connectionQueue?: { length: number };
    };
    setMetric(
      "xdebates_database_pool_connections",
      internal._allConnections?.length ?? 0,
      { role, state: "open" }
    );
    setMetric(
      "xdebates_database_pool_connections",
      internal._freeConnections?.length ?? 0,
      { role, state: "idle" }
    );
    setMetric(
      "xdebates_database_pool_waiters",
      internal._connectionQueue?.length ?? 0,
      { role }
    );
  };
  setMetric("xdebates_database_pool_connection_limit", connectionLimit, { role });
  client.on("acquire", updatePoolMetrics);
  client.on("release", updatePoolMetrics);
  client.on("enqueue", () => {
    incrementMetric("xdebates_database_pool_enqueue_total", { role });
    updatePoolMetrics();
  });
  return client;
}

function database(client: Pool): Database {
  return drizzle<typeof fullSchema, Pool>(client, {
    mode: "default",
    schema: fullSchema,
  });
}

export function getDb(): Database {
  if (!instance) {
    primaryPool ??= pool(
      env.databaseUrl,
      poolSize(env.databasePoolSize, 20),
      "writer"
    );
    instance = database(primaryPool);
  }
  return instance;
}

export function getReadDb(): Database {
  if (!env.databaseReadUrl || env.databaseReadUrl === env.databaseUrl) {
    return getDb();
  }
  if (!readInstance) {
    readPool ??= pool(env.databaseReadUrl, poolSize(env.databaseReadPoolSize, 30), "reader");
    readInstance = database(readPool);
  }
  return readInstance;
}

export async function closeDatabasePools() {
  await Promise.all([primaryPool?.end(), readPool?.end()]);
  primaryPool = undefined;
  readPool = undefined;
  instance = undefined;
  readInstance = undefined;
}
