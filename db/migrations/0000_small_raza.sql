CREATE TABLE `badges` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`description` text NOT NULL,
	`icon` varchar(100) NOT NULL,
	`category` enum('debate','argument','community','milestone') NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `badges_id` PRIMARY KEY(`id`),
	CONSTRAINT `badges_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `follows` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`follower_id` bigint unsigned NOT NULL,
	`following_id` bigint unsigned NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `follows_id` PRIMARY KEY(`id`),
	CONSTRAINT `follow_unique_idx` UNIQUE(`follower_id`,`following_id`)
);
--> statement-breakpoint
CREATE TABLE `user_badges` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`user_id` bigint unsigned NOT NULL,
	`badge_id` bigint unsigned NOT NULL,
	`earned_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `user_badges_id` PRIMARY KEY(`id`),
	CONSTRAINT `ub_unique_idx` UNIQUE(`user_id`,`badge_id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`username` varchar(20) NOT NULL,
	`email` varchar(320) NOT NULL,
	`password_hash` varchar(255) NOT NULL,
	`display_name` varchar(255),
	`avatar_url` text,
	`bio` text,
	`role` enum('user','admin','moderator') NOT NULL DEFAULT 'user',
	`is_active` boolean NOT NULL DEFAULT true,
	`overall_reputation` int NOT NULL DEFAULT 1,
	`followers_count` int NOT NULL DEFAULT 0,
	`following_count` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	`last_login_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_username_unique` UNIQUE(`username`),
	CONSTRAINT `users_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `debate_participants` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`debate_id` bigint unsigned NOT NULL,
	`user_id` bigint unsigned NOT NULL,
	`role` enum('HOST','PARTICIPANT') NOT NULL DEFAULT 'PARTICIPANT',
	`status` enum('JOINED','REQUESTED','INVITED') NOT NULL DEFAULT 'JOINED',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `debate_participants_id` PRIMARY KEY(`id`),
	CONSTRAINT `dp_unique_idx` UNIQUE(`debate_id`,`user_id`)
);
--> statement-breakpoint
CREATE TABLE `debates` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`title` varchar(500) NOT NULL,
	`description` text NOT NULL,
	`topic` varchar(500) NOT NULL,
	`status` enum('open','closed') NOT NULL DEFAULT 'open',
	`category` enum('politics','technology','science','philosophy','ethics','economics','environment','health','education','society','sports','entertainment','other') NOT NULL DEFAULT 'other',
	`creator_id` bigint unsigned NOT NULL,
	`visibility` enum('PUBLIC','PRIVATE') NOT NULL DEFAULT 'PUBLIC',
	`moderation_status` enum('approved','hidden') NOT NULL DEFAULT 'approved',
	`views_count` int NOT NULL DEFAULT 0,
	`participants_count` int NOT NULL DEFAULT 0,
	`arguments_count` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `debates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `arguments` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`debate_id` bigint unsigned NOT NULL,
	`author_id` bigint unsigned NOT NULL,
	`side` enum('for','against') NOT NULL,
	`title` varchar(500) NOT NULL,
	`content` text NOT NULL,
	`evidence` text,
	`moderation_status` enum('approved','hidden') NOT NULL DEFAULT 'approved',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `arguments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`recipient_id` bigint unsigned NOT NULL,
	`sender_id` bigint unsigned,
	`type` enum('debate_invite','argument_posted','follower_new') NOT NULL,
	`title` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`debate_id` bigint unsigned,
	`argument_id` bigint unsigned,
	`is_read` boolean NOT NULL DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `follows` ADD CONSTRAINT `follows_follower_id_users_id_fk` FOREIGN KEY (`follower_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `follows` ADD CONSTRAINT `follows_following_id_users_id_fk` FOREIGN KEY (`following_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_badges` ADD CONSTRAINT `user_badges_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_badges` ADD CONSTRAINT `user_badges_badge_id_badges_id_fk` FOREIGN KEY (`badge_id`) REFERENCES `badges`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `debate_participants` ADD CONSTRAINT `debate_participants_debate_id_debates_id_fk` FOREIGN KEY (`debate_id`) REFERENCES `debates`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `debate_participants` ADD CONSTRAINT `debate_participants_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `debates` ADD CONSTRAINT `debates_creator_id_users_id_fk` FOREIGN KEY (`creator_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `arguments` ADD CONSTRAINT `arguments_debate_id_debates_id_fk` FOREIGN KEY (`debate_id`) REFERENCES `debates`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `arguments` ADD CONSTRAINT `arguments_author_id_users_id_fk` FOREIGN KEY (`author_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_recipient_id_users_id_fk` FOREIGN KEY (`recipient_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_sender_id_users_id_fk` FOREIGN KEY (`sender_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_debate_id_debates_id_fk` FOREIGN KEY (`debate_id`) REFERENCES `debates`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_argument_id_arguments_id_fk` FOREIGN KEY (`argument_id`) REFERENCES `arguments`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `follow_follower_idx` ON `follows` (`follower_id`);--> statement-breakpoint
CREATE INDEX `follow_following_idx` ON `follows` (`following_id`);--> statement-breakpoint
CREATE INDEX `ub_user_idx` ON `user_badges` (`user_id`);--> statement-breakpoint
CREATE INDEX `role_idx` ON `users` (`role`);--> statement-breakpoint
CREATE INDEX `is_active_idx` ON `users` (`is_active`);--> statement-breakpoint
CREATE INDEX `dp_user_status_idx` ON `debate_participants` (`user_id`,`status`);--> statement-breakpoint
CREATE INDEX `debate_creator_idx` ON `debates` (`creator_id`);--> statement-breakpoint
CREATE INDEX `debate_category_idx` ON `debates` (`category`);--> statement-breakpoint
CREATE INDEX `debate_status_idx` ON `debates` (`status`);--> statement-breakpoint
CREATE INDEX `debate_created_idx` ON `debates` (`created_at`);--> statement-breakpoint
CREATE INDEX `arg_debate_idx` ON `arguments` (`debate_id`);--> statement-breakpoint
CREATE INDEX `arg_author_idx` ON `arguments` (`author_id`);--> statement-breakpoint
CREATE INDEX `arg_side_idx` ON `arguments` (`side`);--> statement-breakpoint
CREATE INDEX `arg_created_idx` ON `arguments` (`created_at`);--> statement-breakpoint
CREATE INDEX `notif_recipient_read_created_idx` ON `notifications` (`recipient_id`,`is_read`,`created_at`);