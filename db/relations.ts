import { relations } from "drizzle-orm";
import {
  users,
  follows,
  badges,
  userBadges,
  debates,
  debateParticipants,
  argumentsTable,
  notifications,
} from "./schema";

export const usersRelations = relations(users, ({ many }) => ({
  debates: many(debates),
  arguments: many(argumentsTable),
  notifications: many(notifications),
  userBadges: many(userBadges),
  following: many(follows, { relationName: "following" }),
  followers: many(follows, { relationName: "followers" }),
  debateParticipations: many(debateParticipants),
}));

export const debatesRelations = relations(debates, ({ one, many }) => ({
  creator: one(users, { fields: [debates.creatorId], references: [users.id] }),
  arguments: many(argumentsTable),
  participants: many(debateParticipants),
  notifications: many(notifications),
}));

export const debateParticipantsRelations = relations(
  debateParticipants,
  ({ one }) => ({
    debate: one(debates, {
      fields: [debateParticipants.debateId],
      references: [debates.id],
    }),
    user: one(users, {
      fields: [debateParticipants.userId],
      references: [users.id],
    }),
  })
);

export const argumentsRelations = relations(argumentsTable, ({ one }) => ({
  debate: one(debates, {
    fields: [argumentsTable.debateId],
    references: [debates.id],
  }),
  author: one(users, {
    fields: [argumentsTable.authorId],
    references: [users.id],
  }),
}));

export const followsRelations = relations(follows, ({ one }) => ({
  follower: one(users, {
    fields: [follows.followerId],
    references: [users.id],
    relationName: "follower",
  }),
  following: one(users, {
    fields: [follows.followingId],
    references: [users.id],
    relationName: "following",
  }),
}));

export const badgesRelations = relations(badges, ({ many }) => ({
  userBadges: many(userBadges),
}));

export const userBadgesRelations = relations(userBadges, ({ one }) => ({
  user: one(users, { fields: [userBadges.userId], references: [users.id] }),
  badge: one(badges, { fields: [userBadges.badgeId], references: [badges.id] }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  recipient: one(users, {
    fields: [notifications.recipientId],
    references: [users.id],
  }),
  sender: one(users, {
    fields: [notifications.senderId],
    references: [users.id],
  }),
  debate: one(debates, {
    fields: [notifications.debateId],
    references: [debates.id],
  }),
}));
