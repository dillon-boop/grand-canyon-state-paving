import { and, desc, eq, inArray, isNull, lte, or, sql } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { leadNotificationWorker, quoteNotifications, quoteRequests, quoteSheetAppends } from "../drizzle/schema";
import { getDb } from "./db";
import { SAFE_RETRY_WINDOW_MS } from "./leadEmail";

export async function requiredDb() {
  const db = await getDb();
  if (!db) throw new Error("Lead database is unavailable");
  return db;
}

const claimable = (now: number) => or(
  and(eq(quoteNotifications.status, "pending"), lte(quoteNotifications.availableAt, now)),
  and(eq(quoteNotifications.status, "processing"), lte(quoteNotifications.lockedUntil, now)),
);

export async function dueNotifications(quoteId?: number, limit = 10) {
  const db = await requiredDb();
  const due = claimable(Date.now());
  return db.select({ id: quoteNotifications.id }).from(quoteNotifications)
    .where(quoteId === undefined ? due : and(due, eq(quoteNotifications.quoteRequestId, quoteId)))
    .orderBy(quoteNotifications.availableAt).limit(limit);
}

export async function claimNotification(id: string) {
  const db = await requiredDb();
  const now = Date.now();
  const leaseToken = randomUUID();
  const [result] = await db.update(quoteNotifications).set({
    status: "processing", leaseToken, lockedUntil: now + 120_000, updatedAt: now,
  }).where(and(eq(quoteNotifications.id, id), claimable(now)));
  if (result.affectedRows !== 1) return null;
  const [job] = await db.select().from(quoteNotifications)
    .where(and(eq(quoteNotifications.id, id), eq(quoteNotifications.leaseToken, leaseToken))).limit(1);
  return job ?? null;
}

export async function notificationLead(quoteId: number) {
  const db = await requiredDb();
  const [lead] = await db.select().from(quoteRequests).where(eq(quoteRequests.id, quoteId)).limit(1);
  if (!lead) throw new Error("Stored lead is missing; notification requires review");
  return lead;
}

export async function prepareNotification(id: string, leaseToken: string, payload: string, firstAttemptAt: number) {
  const db = await requiredDb();
  const [result] = await db.update(quoteNotifications).set({ payload, firstAttemptAt, attempts: sql`${quoteNotifications.attempts} + 1`, updatedAt: Date.now() })
    .where(and(eq(quoteNotifications.id, id), eq(quoteNotifications.leaseToken, leaseToken), eq(quoteNotifications.status, "processing")));
  return result.affectedRows === 1;
}

export type NotificationResult = {
  status: "accepted" | "pending" | "failed" | "needs-review";
  availableAt?: number;
  acceptedAt?: number;
  providerMessageId?: string;
  lastError: string | null;
};

export async function finishNotification(id: string, leaseToken: string, result: NotificationResult) {
  const db = await requiredDb();
  await db.update(quoteNotifications).set({ ...result, leaseToken: null, lockedUntil: null, updatedAt: Date.now() })
    .where(and(eq(quoteNotifications.id, id), eq(quoteNotifications.leaseToken, leaseToken), eq(quoteNotifications.status, "processing")));
}

export async function retryNotification(id: string) {
  const db = await requiredDb();
  const [job] = await db.select().from(quoteNotifications).where(eq(quoteNotifications.id, id)).limit(1);
  if (!job) throw new TRPCError({ code: "NOT_FOUND", message: "Notification not found." });
  const now = Date.now();
  if (job.status === "accepted") return { queued: false, reason: "already-accepted" } as const;
  if (job.status === "needs-review" || (job.firstAttemptAt !== null && now - job.firstAttemptAt >= SAFE_RETRY_WINDOW_MS)) {
    throw new TRPCError({ code: "CONFLICT", message: "Review the provider record first. The safe deduplication window expired or the payload conflicted; automatic resending is blocked." });
  }
  const eligible = or(inArray(quoteNotifications.status, ["failed", "pending"]), and(eq(quoteNotifications.status, "processing"), lte(quoteNotifications.lockedUntil, now)));
  const [result] = await db.update(quoteNotifications).set({ status: "pending", availableAt: now, lastError: null, leaseToken: null, lockedUntil: null, updatedAt: now })
    .where(and(eq(quoteNotifications.id, id), eligible));
  return { queued: result.affectedRows === 1, reason: result.affectedRows === 1 ? "queued" : "in-progress" } as const;
}

export async function adminLeadPage(page: number) {
  const db = await requiredDb();
  const leads = await db.select().from(quoteRequests).orderBy(desc(quoteRequests.id)).limit(25).offset(page * 25);
  const ids = leads.map(lead => lead.id);
  const notifications = ids.length ? await db.select({
    id: quoteNotifications.id, quoteRequestId: quoteNotifications.quoteRequestId, recipient: quoteNotifications.recipient,
    status: quoteNotifications.status, attempts: quoteNotifications.attempts, lastError: quoteNotifications.lastError,
    lockedUntil: quoteNotifications.lockedUntil,
    providerMessageId: quoteNotifications.providerMessageId, acceptedAt: quoteNotifications.acceptedAt,
  }).from(quoteNotifications).where(inArray(quoteNotifications.quoteRequestId, ids)) : [];
  const appends = ids.length ? await db.select({ id: quoteSheetAppends.id, quoteRequestId: quoteSheetAppends.quoteRequestId,
    status: quoteSheetAppends.status, attempts: quoteSheetAppends.attempts, lastError: quoteSheetAppends.lastError,
    lockedUntil: quoteSheetAppends.lockedUntil, appendedAt: quoteSheetAppends.appendedAt,
  }).from(quoteSheetAppends).where(inArray(quoteSheetAppends.quoteRequestId, ids)) : [];
  return leads.map(lead => ({ ...lead, notifications: notifications.filter(job => job.quoteRequestId === lead.id), sheetAppend: appends.find(job => job.quoteRequestId === lead.id) ?? null }));
}

export async function workerStatus() {
  const db = await requiredDb();
  const [worker] = await db.select().from(leadNotificationWorker).where(eq(leadNotificationWorker.id, 1)).limit(1);
  return worker ?? null;
}

export async function recordWorkerRun(taskUid: string, lastError: string | null) {
  const db = await requiredDb();
  await db.update(leadNotificationWorker).set({ lastRunAt: Date.now(), lastError })
    .where(eq(leadNotificationWorker.scheduleCronTaskUid, taskUid));
}
