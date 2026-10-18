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
  boolean,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable(
  "users",
  {
    id: serial("id").primaryKey(),
    username: varchar("username", { length: 20 }).notNull().unique(),
    email: varchar("email", { length: 320 }).notNull().unique(),
    passwordHash: varchar("password_hash", { length: 255 }).notNull(),
    displayName: varchar("display_name", { length: 255 }),
    avatarUrl: text("avatar_url"),
    bio: text("bio"),
    role: mysqlEnum("role", ["user", "admin", "moderator"])
      .default("user")
      .notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    overallReputation: int("overall_reputation").default(1).notNull(),
    followersCount: int("followers_count").default(0).notNull(),
    followingCount: int("following_count").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
    lastLoginAt: timestamp("last_login_at").defaultNow().notNull(),
  },
  (table) => [
    index("role_idx").on(table.role),
    index("is_active_idx").on(table.isActive),
  ]
);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const follows = mysqlTable(
  "follows",
  {
    id: serial("id").primaryKey(),
    followerId: bigint("follower_id", {
      mode: "number",
      unsigned: true,
    })
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    followingId: bigint("following_id", {
      mode: "number",
      unsigned: true,
    })
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("follow_unique_idx").on(table.followerId, table.followingId),
    index("follow_follower_idx").on(table.followerId),
    index("follow_following_idx").on(table.followingId),
  ]
);

export const badges = mysqlTable("badges", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  description: text("description").notNull(),
  icon: varchar("icon", { length: 100 }).notNull(),
  category: mysqlEnum("category", [
    "debate",
    "argument",
    "community",
    "milestone",
  ]).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userBadges = mysqlTable(
  "user_badges",
  {
    id: serial("id").primaryKey(),
    userId: bigint("user_id", {
      mode: "number",
      unsigned: true,
    })
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    badgeId: bigint("badge_id", {
      mode: "number",
      unsigned: true,
    })
      .references(() => badges.id, { onDelete: "cascade" })
      .notNull(),
    earnedAt: timestamp("earned_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("ub_unique_idx").on(table.userId, table.badgeId),
    index("ub_user_idx").on(table.userId),
  ]
);
