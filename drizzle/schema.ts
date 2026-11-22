import { bigint, index, int, mysqlEnum, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const quoteRequests = mysqlTable("quoteRequests", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  phone: varchar("phone", { length: 32 }).notNull(),
  email: varchar("email", { length: 320 }),
  projectType: mysqlEnum("projectType", [
    "residential-driveway", "commercial-lot", "private-road", "farm-access", "other",
  ]).notNull(),
  location: varchar("location", { length: 180 }).notNull(),
  details: text("details").notNull(),
  status: mysqlEnum("status", ["new", "contacted", "quoted", "closed"]).default("new").notNull(),
  // Nullable so pre-existing leads and older deployed form clients remain valid.
  submissionId: varchar("submissionId", { length: 36 }).unique(),
  submittedAtMs: bigint("submittedAtMs", { mode: "number" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const quoteNotifications = mysqlTable("quoteNotifications", {
  id: varchar("id", { length: 36 }).primaryKey(),
  quoteRequestId: int("quoteRequestId").notNull(),
  recipient: varchar("recipient", { length: 320 }).notNull(),
  status: mysqlEnum("status", ["pending", "processing", "accepted", "failed", "needs-review"]).default("pending").notNull(),
  attempts: int("attempts").default(0).notNull(),
  availableAt: bigint("availableAt", { mode: "number" }).notNull(),
  leaseToken: varchar("leaseToken", { length: 36 }),
  lockedUntil: bigint("lockedUntil", { mode: "number" }),
  firstAttemptAt: bigint("firstAttemptAt", { mode: "number" }),
  // Freeze the exact provider payload before first send; retries must not change it.
  payload: text("payload"),
  providerMessageId: varchar("providerMessageId", { length: 128 }),
  acceptedAt: bigint("acceptedAt", { mode: "number" }),
  lastError: varchar("lastError", { length: 320 }),
  createdAt: bigint("createdAt", { mode: "number" }).notNull(),
  updatedAt: bigint("updatedAt", { mode: "number" }).notNull(),
}, table => [
  uniqueIndex("quote_notification_recipient_unique").on(table.quoteRequestId, table.recipient),
  index("quote_notification_due_idx").on(table.status, table.availableAt),
]);

export const quoteSheetAppends = mysqlTable("quoteSheetAppends", {
  id: varchar("id", { length: 36 }).primaryKey(),
  quoteRequestId: int("quoteRequestId").notNull().unique(),
  metadataId: int("metadataId").notNull().unique(),
  valuesJson: text("valuesJson").notNull(),
  status: mysqlEnum("status", ["pending", "processing", "appended", "failed", "needs-review"]).default("pending").notNull(),
  attempts: int("attempts").default(0).notNull(),
  availableAt: bigint("availableAt", { mode: "number" }).notNull(),
  leaseToken: varchar("leaseToken", { length: 36 }),
  lockedUntil: bigint("lockedUntil", { mode: "number" }),
  appendedAt: bigint("appendedAt", { mode: "number" }),
  lastError: varchar("lastError", { length: 320 }),
  createdAt: bigint("createdAt", { mode: "number" }).notNull(),
  updatedAt: bigint("updatedAt", { mode: "number" }).notNull(),
}, table => [index("quote_sheet_append_due_idx").on(table.status, table.availableAt)]);

export const leadNotificationWorker = mysqlTable("leadNotificationWorker", {
  id: int("id").primaryKey(),
  scheduleCronTaskUid: varchar("schedule_cron_task_uid", { length: 65 }),
  lastRunAt: bigint("lastRunAt", { mode: "number" }),
  lastError: varchar("lastError", { length: 320 }),
}, table => [index("lead_worker_task_uid_idx").on(table.scheduleCronTaskUid)]);

export type QuoteRequest = typeof quoteRequests.$inferSelect;
export type InsertQuoteRequest = typeof quoteRequests.$inferInsert;
export type QuoteNotification = typeof quoteNotifications.$inferSelect;
export type QuoteSheetAppend = typeof quoteSheetAppends.$inferSelect;
