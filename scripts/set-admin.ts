import { eq } from "drizzle-orm";
import * as schema from "@db/schema";
import { getDb, closeDatabasePools } from "../api/queries/connection";

async function main() {
  const db = getDb();
  const usernameToUpdate = process.argv[2] || "xdebates";

  console.log(`Connecting to database to update '${usernameToUpdate}' to admin...`);

  const result = await db
    .update(schema.users)
    .set({ role: "admin" })
    .where(eq(schema.users.username, usernameToUpdate));

  console.log("Query executed successfully.", result);

  await closeDatabasePools();
  process.exit(0);
}

main().catch((err) => {
  console.error("Failed to update user:", err);
  process.exit(1);
});
