CREATE TABLE `leadNotificationWorker` (
	`id` int NOT NULL,
	`schedule_cron_task_uid` varchar(65),
	`lastRunAt` bigint,
	`lastError` varchar(320),
	CONSTRAINT `leadNotificationWorker_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `quoteNotifications` (
	`id` varchar(36) NOT NULL,
	`quoteRequestId` int NOT NULL,
	`recipient` varchar(320) NOT NULL,
	`status` enum('pending','processing','accepted','failed','needs-review') NOT NULL DEFAULT 'pending',
	`attempts` int NOT NULL DEFAULT 0,
	`availableAt` bigint NOT NULL,
	`leaseToken` varchar(36),
	`lockedUntil` bigint,
	`firstAttemptAt` bigint,
	`payload` text,
	`providerMessageId` varchar(128),
	`acceptedAt` bigint,
	`lastError` varchar(320),
	`createdAt` bigint NOT NULL,
	`updatedAt` bigint NOT NULL,
	CONSTRAINT `quoteNotifications_id` PRIMARY KEY(`id`),
	CONSTRAINT `quote_notification_recipient_unique` UNIQUE(`quoteRequestId`,`recipient`)
);
--> statement-breakpoint
ALTER TABLE `quoteRequests` ADD `submissionId` varchar(36);--> statement-breakpoint
ALTER TABLE `quoteRequests` ADD CONSTRAINT `quoteRequests_submissionId_unique` UNIQUE(`submissionId`);--> statement-breakpoint
CREATE INDEX `lead_worker_task_uid_idx` ON `leadNotificationWorker` (`schedule_cron_task_uid`);--> statement-breakpoint
CREATE INDEX `quote_notification_due_idx` ON `quoteNotifications` (`status`,`availableAt`);