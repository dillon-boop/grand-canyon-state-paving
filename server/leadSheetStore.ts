import { and, eq, inArray, lte, or, sql } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { quoteSheetAppends } from "../drizzle/schema";
import { requiredDb } from "./leadStore";

const eligible = (now: number) => or(and(eq(quoteSheetAppends.status, "pending"), lte(quoteSheetAppends.availableAt, now)), and(eq(quoteSheetAppends.status, "processing"), lte(quoteSheetAppends.lockedUntil, now)));

export async function dueSheetAppends(quoteId?: number, limit = 2) {
  const db = await requiredDb();
  const where = eligible(Date.now());
  return db.select({ id: quoteSheetAppends.id }).from(quoteSheetAppends).where(quoteId === undefined ? where : and(where, eq(quoteSheetAppends.quoteRequestId, quoteId))).orderBy(quoteSheetAppends.availableAt).limit(limit);
}

export async function claimSheetAppend(id: string) {
  const db = await requiredDb(); const now = Date.now(); const leaseToken = randomUUID();
  const [result] = await db.update(quoteSheetAppends).set({ status: "processing", leaseToken, lockedUntil: now + 120_000, attempts: sql`${quoteSheetAppends.attempts} + 1`, updatedAt: now }).where(and(eq(quoteSheetAppends.id, id), eligible(now)));
  if (result.affectedRows !== 1) return null;
  const [job] = await db.select().from(quoteSheetAppends).where(and(eq(quoteSheetAppends.id, id), eq(quoteSheetAppends.leaseToken, leaseToken))).limit(1);
  return job ?? null;
}

export async function finishSheetAppend(id: string, leaseToken: string, state: { status: "pending" | "appended" | "failed" | "needs-review"; lastError: string | null; availableAt?: number; appendedAt?: number }) {
  const db = await requiredDb();
  await db.update(quoteSheetAppends).set({ ...state, leaseToken: null, lockedUntil: null, updatedAt: Date.now() }).where(and(eq(quoteSheetAppends.id, id), eq(quoteSheetAppends.leaseToken, leaseToken), eq(quoteSheetAppends.status, "processing")));
}

export async function retrySheetAppend(id: string) {
  const db = await requiredDb();
  const [job] = await db.select().from(quoteSheetAppends).where(eq(quoteSheetAppends.id, id)).limit(1);
  if (!job) throw new TRPCError({ code: "NOT_FOUND", message: "Spreadsheet append not found." });
  if (job.status === "appended") return { queued: false, reason: "already-appended" } as const;
  if (job.status === "needs-review") throw new TRPCError({ code: "CONFLICT", message: "Review the spreadsheet duplicate-marker collision first. Do not replace its identity or blindly append again." });
  const now = Date.now();
  const condition = or(inArray(quoteSheetAppends.status, ["pending", "failed"]), and(eq(quoteSheetAppends.status, "processing"), lte(quoteSheetAppends.lockedUntil, now)));
  const [result] = await db.update(quoteSheetAppends).set({ status: "pending", availableAt: now, lastError: null, leaseToken: null, lockedUntil: null, updatedAt: now }).where(and(eq(quoteSheetAppends.id, id), condition));
  return { queued: result.affectedRows === 1, reason: result.affectedRows === 1 ? "queued" : "in-progress" } as const;
}
