import { describe, expect, it } from "vitest";
import { readFile, readdir } from "node:fs/promises";
import { generateMySQLDrizzleJson, generateMySQLMigration } from "drizzle-kit/api";
import * as schema from "@db/schema";

describe("Drizzle migration metadata", () => {
  it("keeps the scalable read-model snapshot linear and current", async () => {
    const files = await readdir("db/migrations/meta");
    const snapshotNames = files
      .filter((file) => file.endsWith("_snapshot.json"))
      .sort();

    const snapshots = await Promise.all(
      snapshotNames.map(name =>
        readFile(`db/migrations/meta/${name}`, "utf8").then(JSON.parse)
      )
    );
    for (let index = 1; index < snapshots.length; index += 1) {
      expect(snapshots[index].prevId).toBe(snapshots[index - 1].id);
    }
    const current = snapshots.at(-1)!;

    const generated = await generateMySQLDrizzleJson(schema, current.prevId);
    await expect(generateMySQLMigration(current, generated)).resolves.toEqual([]);
  });
});
