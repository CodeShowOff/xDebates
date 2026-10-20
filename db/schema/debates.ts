import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  text,
  timestamp,
  bigint,
  int,
  index,
  uniqueIndex,
} from "drizzle-orm/mysql-core";
import { users } from "./users";

export const debates = mysqlTable(
  "debates",
  {
    id: serial("id").primaryKey(),
    title: varchar("title", { length: 500 }).notNull(),
    description: text("description").notNull(),
    topic: varchar("topic", { length: 500 }).notNull(),
    status: mysqlEnum("status", ["open", "closed"]).default("open").notNull(),
    category: mysqlEnum("category", [
      "politics",
      "technology",
      "science",
      "philosophy",
      "ethics",
      "economics",
      "environment",
      "health",
      "education",
      "society",
      "sports",
      "entertainment",
      "other",
    ])
      .default("other")
      .notNull(),
    creatorId: bigint("creator_id", {
      mode: "number",
      unsigned: true,
    })
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    visibility: mysqlEnum("visibility", ["PUBLIC", "PRIVATE"])
      .default("PUBLIC")
      .notNull(),
    moderationStatus: mysqlEnum("moderation_status", ["approved", "hidden"])
      .default("approved")
      .notNull(),
    viewsCount: int("views_count").default(0).notNull(),
    participantsCount: int("participants_count").default(0).notNull(),
    argumentsCount: int("arguments_count").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("debate_creator_idx").on(table.creatorId),
    index("debate_category_idx").on(table.category),
    index("debate_status_idx").on(table.status),
    index("debate_created_idx").on(table.createdAt),
  ]
);

export type Debate = typeof debates.$inferSelect;
export type InsertDebate = typeof debates.$inferInsert;

export const debateParticipants = mysqlTable(
  "debate_participants",
  {
    id: serial("id").primaryKey(),
    debateId: bigint("debate_id", {
      mode: "number",
      unsigned: true,
    })
      .references(() => debates.id, { onDelete: "cascade" })
      .notNull(),
    userId: bigint("user_id", {
      mode: "number",
      unsigned: true,
    })
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    role: mysqlEnum("role", ["HOST", "PARTICIPANT"])
      .default("PARTICIPANT")
      .notNull(),
    status: mysqlEnum("status", ["JOINED", "REQUESTED", "INVITED"])
      .default("JOINED")
      .notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("dp_unique_idx").on(table.debateId, table.userId),
    index("dp_user_status_idx").on(table.userId, table.status),
  ]
);
