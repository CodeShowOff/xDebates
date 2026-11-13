import type { RowDataPacket } from "mysql2";
import { createConnection } from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import { migrate } from "drizzle-orm/mysql2/migrator";
import { env } from "./lib/core/env";
import { logger } from "./lib/telemetry/logger";

const lockName = "xdebates:migrate";
const connection = await createConnection(env.databaseUrl);

try {
  const [rows] = await connection.query<
    (RowDataPacket & { acquired: number | null })[]
  >(
    "SELECT GET_LOCK(?, 600) AS acquired",
    [lockName]
  );
  if (rows[0]?.acquired !== 1) {
    throw new Error("Could not acquire the MySQL migration advisory lock.");
  }
  await migrate(drizzle(connection), { migrationsFolder: "db/migrations" });
  logger.info("Database migrations completed.");
} finally {
  await connection.query("SELECT RELEASE_LOCK(?)", [lockName]).catch(() => undefined);
  await connection.end();
}
