import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  text,
  timestamp,
  bigint,
  boolean,
  index,
} from "drizzle-orm/mysql-core";
import { users } from "./users";
import { debates } from "./debates";
import { argumentsTable } from "./arguments";

export const notifications = mysqlTable(
  "notifications",
  {
    id: serial("id").primaryKey(),
    recipientId: bigint("recipient_id", {
      mode: "number",
      unsigned: true,
    })
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    senderId: bigint("sender_id", {
      mode: "number",
      unsigned: true,
    }).references(() => users.id, { onDelete: "set null" }),
    type: mysqlEnum("type", [
      "debate_invite",
      "argument_posted",
      "follower_new",
    ]).notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    message: text("message").notNull(),
    debateId: bigint("debate_id", {
      mode: "number",
      unsigned: true,
    }).references(() => debates.id, { onDelete: "cascade" }),
    argumentId: bigint("argument_id", {
      mode: "number",
      unsigned: true,
    }).references(() => argumentsTable.id, { onDelete: "cascade" }),
    isRead: boolean("is_read").default(false).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("notif_recipient_read_created_idx").on(
      table.recipientId,
      table.isRead,
      table.createdAt
    ),
  ]
);

export type Notification = typeof notifications.$inferSelect;
