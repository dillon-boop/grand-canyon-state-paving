import { randomUUID } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import mysql from "mysql2/promise";
import { describe, expect, it, vi } from "vitest";
import { createQuoteRequest, getDb } from "./db";
import { quoteNotifications } from "../drizzle/schema";
import { deliverNotification } from "./leadNotifications";

// Explicit opt-in only: normal tests never read or write live database records.
// Creates ONE clearly synthetic retained lead, never deletes or reads customer data.
describe.skipIf(process.env.LIVE_LEAD_STORAGE_TEST !== "1")("synthetic durable storage integration", () => {
  it("commits one quote/outbox, deduplicates concurrent retries, rejects changed payload, and rolls back failed outbox insertion", async () => {
    const validationPath = "research/lead-storage-validation.json";
    const prior = existsSync(validationPath) ? JSON.parse(readFileSync(validationPath, "utf8")) : null;
    const submissionId = prior?.submissionId ?? randomUUID();
    writeFileSync(validationPath, JSON.stringify({ submissionId }) + "\n");
    const request = { name: "[SYSTEM TEST] Lead storage validation — not a customer", phone: "928-555-0100", projectType: "residential-driveway" as const, email: null, location: "", details: "", submissionId };
    const connection = await mysql.createConnection(process.env.DATABASE_URL!);
    const db = await getDb();
    if (!db) throw new Error("Database not configured");
    try {
      const [before] = await connection.query<mysql.RowDataPacket[]>("SELECT COUNT(*) AS n FROM quoteRequests WHERE submissionId IS NULL");
      const results = await Promise.all([createQuoteRequest(request), createQuoteRequest(request), createQuoteRequest(request)]);
      expect(new Set(results.map(result => result.id)).size).toBe(1);
      const [quotes] = await connection.query<mysql.RowDataPacket[]>("SELECT id FROM quoteRequests WHERE submissionId = ?", [submissionId]);
      expect(quotes).toHaveLength(1);
      const [jobs] = await connection.query<mysql.RowDataPacket[]>("SELECT id, recipient, status FROM quoteNotifications WHERE quoteRequestId = ?", [quotes[0].id]);
      expect(jobs).toHaveLength(1); expect(jobs[0].recipient).toBe("dillon@ajaxdigital.com");
      await expect(createQuoteRequest({ ...request, name: "[SYSTEM TEST] conflicting payload" })).rejects.toMatchObject({ code: "CONFLICT" });

      // Simulate the second transactional write failing. The earlier quote insert
      // is rolled back by the REAL database transaction, not deleted afterward.
      const rollbackId = randomUUID();
      const originalTransaction = db.transaction.bind(db);
      const originalMethod = db.transaction;
      db.transaction = ((callback: (tx: unknown) => unknown) => originalTransaction(async tx => callback(new Proxy(tx, {
        get(target, property) {
          if (property === "insert") return (table: unknown) => {
            if (table === quoteNotifications) throw new Error("Synthetic outbox-write failure");
            return target.insert(table as never);
          };
          const value = Reflect.get(target, property);
          return typeof value === "function" ? value.bind(target) : value;
        },
      })))) as typeof db.transaction;
      try { await expect(createQuoteRequest({ ...request, submissionId: rollbackId })).rejects.toThrow("Synthetic outbox-write failure"); }
      finally { db.transaction = originalMethod; }
      const [rolledBack] = await connection.query<mysql.RowDataPacket[]>("SELECT COUNT(*) AS n FROM quoteRequests WHERE submissionId = ?", [rollbackId]);
      expect(Number(rolledBack[0].n)).toBe(0);

      // At this stage there are no provider credentials. A failure remains visible
      // and cannot erase the already committed lead. No email is sent here.
      vi.stubEnv("RESEND_API_KEY", "");
      try { expect(await deliverNotification(jobs[0].id)).toBe("failed"); }
      finally { vi.unstubAllEnvs(); }
      const [retained] = await connection.query<mysql.RowDataPacket[]>("SELECT id FROM quoteRequests WHERE submissionId = ?", [submissionId]);
      expect(retained).toHaveLength(1);
      const [state] = await connection.query<mysql.RowDataPacket[]>("SELECT status, attempts, lastError FROM quoteNotifications WHERE id = ?", [jobs[0].id]);
      expect(state[0].status).toBe("failed"); expect(Number(state[0].attempts)).toBe(0);
      const [after] = await connection.query<mysql.RowDataPacket[]>("SELECT COUNT(*) AS n FROM quoteRequests WHERE submissionId IS NULL");
      expect(Number(after[0].n)).toBeGreaterThanOrEqual(Number(before[0].n));
      writeFileSync("research/lead-storage-validation.json", JSON.stringify({ submissionId, quoteId: quotes[0].id, notificationId: jobs[0].id, concurrentRetries: results.length, quoteRows: quotes.length, notificationRows: jobs.length, rollbackVerified: true, originalLeadCountBefore: before[0].n, originalLeadCountAfter: after[0].n, notificationStatus: state[0].status, providerAccepted: false, checkedAt: new Date().toISOString() }, null, 2) + "\n");
    } finally { await connection.end(); }
  }, 30_000);
});
