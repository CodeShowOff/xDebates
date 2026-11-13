import { sql } from "drizzle-orm";
import { getDb, closeDatabasePools } from "../api/queries/connection";

async function main() {
  const db = getDb();
  await db.execute(sql`SELECT 1`);
  console.log("xDebates MySQL connection OK.");
  await closeDatabasePools();
  process.exit(0);
}

main().catch((err) => {
  console.error("Database check failed:", err);
  process.exit(1);
});
