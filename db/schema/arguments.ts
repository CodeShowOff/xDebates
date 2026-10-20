import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  text,
  timestamp,
  bigint,
  index,
} from "drizzle-orm/mysql-core";
import { debates } from "./debates";
import { users } from "./users";

export const argumentsTable = mysqlTable(
  "arguments",
  {
    id: serial("id").primaryKey(),
    debateId: bigint("debate_id", {
      mode: "number",
      unsigned: true,
    })
      .references(() => debates.id, { onDelete: "cascade" })
      .notNull(),
    authorId: bigint("author_id", {
      mode: "number",
      unsigned: true,
    })
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    side: mysqlEnum("side", ["for", "against"]).notNull(),
    title: varchar("title", { length: 500 }).notNull(),
    content: text("content").notNull(),
    evidence: text("evidence"),
    moderationStatus: mysqlEnum("moderation_status", ["approved", "hidden"])
      .default("approved")
      .notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("arg_debate_idx").on(table.debateId),
    index("arg_author_idx").on(table.authorId),
    index("arg_side_idx").on(table.side),
    index("arg_created_idx").on(table.createdAt),
  ]
);

export type Argument = typeof argumentsTable.$inferSelect;
export type InsertArgument = typeof argumentsTable.$inferInsert;
