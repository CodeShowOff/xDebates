import { eq, or } from "drizzle-orm";
import * as schema from "@db/schema";
import { getDb } from "./connection";

export async function findUserById(id: number) {
  const rows = await getDb()
    .select()
    .from(schema.users)
    .where(eq(schema.users.id, id))
    .limit(1);
  return rows.at(0);
}

export async function findUserByIdentifier(identifier: string) {
  const normalized = identifier.trim().toLowerCase();
  const rows = await getDb()
    .select()
    .from(schema.users)
    .where(
      or(
        eq(schema.users.email, normalized),
        eq(schema.users.username, identifier.trim())
      )
    )
    .limit(1);
  return rows.at(0);
}
