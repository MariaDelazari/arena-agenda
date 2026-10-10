CREATE TABLE IF NOT EXISTS `audit_events` (
	`id` text PRIMARY KEY NOT NULL,
	`actor_id` text NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` text NOT NULL,
	`action` text NOT NULL,
	`details` text DEFAULT '{}' NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`actor_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `audit_entity_idx` ON `audit_events` (`entity_type`,`entity_id`,`created_at`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `auth_attempts` (
	`key` text PRIMARY KEY NOT NULL,
	`count` integer NOT NULL,
	`resets_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `entries` (
	`id` text PRIMARY KEY NOT NULL,
	`gym_id` text NOT NULL,
	`user_id` text NOT NULL,
	`kind` text NOT NULL,
	`date` text NOT NULL,
	`starts` integer NOT NULL,
	`ends` integer NOT NULL,
	`start_epoch` integer NOT NULL,
	`end_epoch` integer NOT NULL,
	`status` text DEFAULT 'CONFIRMED' NOT NULL,
	`title` text NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`version` integer DEFAULT 1 NOT NULL,
	`policy_version` integer NOT NULL,
	`request_key` text NOT NULL,
	`payload_hash` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`gym_id`) REFERENCES `gyms`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "entries_kind_ck" CHECK("entries"."kind" IN ('BOOKING','BLOCK')),
	CONSTRAINT "entries_status_ck" CHECK("entries"."status" IN ('CONFIRMED','CANCELLED')),
	CONSTRAINT "entries_grid_ck" CHECK("entries"."starts" >= 0 AND "entries"."ends" <= 1440 AND "entries"."starts" < "entries"."ends" AND "entries"."starts" % 30 = 0 AND "entries"."ends" % 30 = 0),
	CONSTRAINT "entries_epoch_ck" CHECK("entries"."end_epoch" > "entries"."start_epoch"),
	CONSTRAINT "entries_date_ck" CHECK(length("entries"."date") = 10 AND "entries"."date" GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date("entries"."date", '+0 days') = "entries"."date")
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `entries_request_uq` ON `entries` (`user_id`,`request_key`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `entries_gym_date_idx` ON `entries` (`gym_id`,`date`,`status`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `entries_user_date_idx` ON `entries` (`user_id`,`date`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `entry_timezones` (
	`entry_id` text PRIMARY KEY NOT NULL,
	`timezone` text NOT NULL,
	FOREIGN KEY (`entry_id`) REFERENCES `entries`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `date_exceptions` (
	`id` text PRIMARY KEY NOT NULL,
	`gym_id` text NOT NULL,
	`date` text NOT NULL,
	`closed` integer DEFAULT 0 NOT NULL,
	`windows` text DEFAULT '[]' NOT NULL,
	`reason` text DEFAULT '' NOT NULL,
	FOREIGN KEY (`gym_id`) REFERENCES `gyms`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "exceptions_json_ck" CHECK(json_valid("date_exceptions"."windows") AND "date_exceptions"."closed" IN (0,1))
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `exceptions_gym_date_uq` ON `date_exceptions` (`gym_id`,`date`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `gyms` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`address` text NOT NULL,
	`capacity` integer,
	`sports` text DEFAULT '[]' NOT NULL,
	`resources` text DEFAULT '[]' NOT NULL,
	`timezone` text DEFAULT 'America/Sao_Paulo' NOT NULL,
	`active` integer DEFAULT 1 NOT NULL,
	`durations` text DEFAULT '[30,60,90,120]' NOT NULL,
	`min_lead_minutes` integer DEFAULT 60 NOT NULL,
	`max_lead_days` integer DEFAULT 60 NOT NULL,
	`cancel_lead_minutes` integer DEFAULT 60 NOT NULL,
	`version` integer DEFAULT 1 NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT "gyms_active_ck" CHECK("gyms"."active" IN (0,1)),
	CONSTRAINT "gyms_capacity_ck" CHECK("gyms"."capacity" IS NULL OR "gyms"."capacity" > 0),
	CONSTRAINT "gyms_policy_ck" CHECK("gyms"."min_lead_minutes" >= 0 AND "gyms"."max_lead_days" BETWEEN 1 AND 365 AND "gyms"."cancel_lead_minutes" >= 0),
	CONSTRAINT "gyms_json_ck" CHECK(json_valid("gyms"."sports") AND json_valid("gyms"."resources") AND json_valid("gyms"."durations"))
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `gyms_active_name_idx` ON `gyms` (`active`,`name`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `weekly_hours` (
	`id` text PRIMARY KEY NOT NULL,
	`gym_id` text NOT NULL,
	`weekday` integer NOT NULL,
	`opens` integer NOT NULL,
	`closes` integer NOT NULL,
	FOREIGN KEY (`gym_id`) REFERENCES `gyms`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "hours_grid_ck" CHECK("weekly_hours"."weekday" BETWEEN 0 AND 6 AND "weekly_hours"."opens" >= 0 AND "weekly_hours"."closes" <= 1440 AND "weekly_hours"."opens" < "weekly_hours"."closes" AND "weekly_hours"."opens" % 30 = 0 AND "weekly_hours"."closes" % 30 = 0)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `hours_gym_day_idx` ON `weekly_hours` (`gym_id`,`weekday`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `occupied_slots` (
	`gym_id` text NOT NULL,
	`date` text NOT NULL,
	`minute` integer NOT NULL,
	`entry_id` text NOT NULL,
	PRIMARY KEY(`gym_id`, `date`, `minute`),
	FOREIGN KEY (`gym_id`) REFERENCES `gyms`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`entry_id`) REFERENCES `entries`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "slots_grid_ck" CHECK("occupied_slots"."minute" >= 0 AND "occupied_slots"."minute" < 1440 AND "occupied_slots"."minute" % 30 = 0)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `slots_entry_idx` ON `occupied_slots` (`entry_id`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `operation_guards` (
	`id` text PRIMARY KEY NOT NULL,
	`passed` integer NOT NULL,
	CONSTRAINT "guard_passed_ck" CHECK("operation_guards"."passed" = 1)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `sessions` (
	`token_hash` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `sessions_user_idx` ON `sessions` (`user_id`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `sessions_expiry_idx` ON `sessions` (`expires_at`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `workspace_settings` (
	`id` integer PRIMARY KEY NOT NULL,
	`owner_subject` text NOT NULL,
	`created_at` integer NOT NULL,
	CONSTRAINT "settings_singleton_ck" CHECK("workspace_settings"."id" = 1)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `users` (
	`id` text PRIMARY KEY NOT NULL,
	`subject` text NOT NULL,
	`email` text NOT NULL,
	`name` text NOT NULL,
	`phone` text DEFAULT '' NOT NULL,
	`password_hash` text NOT NULL,
	`role` text DEFAULT 'USER' NOT NULL,
	`active` integer DEFAULT 1 NOT NULL,
	`version` integer DEFAULT 1 NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT "users_role_ck" CHECK("users"."role" IN ('ADMIN','USER')),
	CONSTRAINT "users_active_ck" CHECK("users"."active" IN (0,1))
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `users_subject_uq` ON `users` (`subject`);--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `users_email_uq` ON `users` (`email`);
--> statement-breakpoint
INSERT OR IGNORE INTO entry_timezones(entry_id,timezone) SELECT e.id,g.timezone FROM entries e JOIN gyms g ON g.id=e.gym_id;
