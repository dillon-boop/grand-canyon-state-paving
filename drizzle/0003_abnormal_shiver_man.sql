CREATE TABLE `quoteSheetAppends` (
	`id` varchar(36) NOT NULL,
	`quoteRequestId` int NOT NULL,
	`metadataId` int NOT NULL,
	`valuesJson` text NOT NULL,
	`status` enum('pending','processing','appended','failed','needs-review') NOT NULL DEFAULT 'pending',
	`attempts` int NOT NULL DEFAULT 0,
	`availableAt` bigint NOT NULL,
	`leaseToken` varchar(36),
	`lockedUntil` bigint,
	`appendedAt` bigint,
	`lastError` varchar(320),
	`createdAt` bigint NOT NULL,
	`updatedAt` bigint NOT NULL,
	CONSTRAINT `quoteSheetAppends_id` PRIMARY KEY(`id`),
	CONSTRAINT `quoteSheetAppends_quoteRequestId_unique` UNIQUE(`quoteRequestId`),
	CONSTRAINT `quoteSheetAppends_metadataId_unique` UNIQUE(`metadataId`)
);
--> statement-breakpoint
ALTER TABLE `quoteRequests` ADD `submittedAtMs` bigint;--> statement-breakpoint
CREATE INDEX `quote_sheet_append_due_idx` ON `quoteSheetAppends` (`status`,`availableAt`);