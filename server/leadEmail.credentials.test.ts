import { readFileSync, writeFileSync } from "node:fs";
import mysql from "mysql2/promise";
import { describe, expect, it } from "vitest";
import { emailConfiguration } from "./leadEmail";
import { retryNotification } from "./leadStore";
import { deliverNotification } from "./leadNotifications";

// Never sends email during the ordinary test suite. Explicit opt-in validates
// only the previously retained SYSTEM TEST lead; accepted jobs are not resent.
describe.skipIf(process.env.LIVE_EMAIL_VALIDATION !== "1")("protected email credential validation", () => {
  it("validates provider acceptance for the existing synthetic lead only", async () => {
    emailConfiguration();
    const validationPath = "research/lead-storage-validation.json";
    const validation = JSON.parse(readFileSync(validationPath, "utf8"));
    const connection = await mysql.createConnection(process.env.DATABASE_URL!);
    try {
      const [synthetic] = await connection.execute<mysql.RowDataPacket[]>("SELECT id FROM quoteRequests WHERE submissionId = ? AND name = ?", [validation.submissionId, "[SYSTEM TEST] Lead storage validation — not a customer"]);
      expect(synthetic).toHaveLength(1);
      const [notification] = await connection.execute<mysql.RowDataPacket[]>("SELECT id, recipient FROM quoteNotifications WHERE id = ? AND quoteRequestId = ?", [validation.notificationId, synthetic[0].id]);
      expect(notification).toHaveLength(1); expect(notification[0].recipient).toBe("dillon@ajaxdigital.com");
      const retry = await retryNotification(validation.notificationId);
      if (retry.queued) expect(await deliverNotification(validation.notificationId)).toBe("accepted");
      const [state] = await connection.execute<mysql.RowDataPacket[]>("SELECT status, providerMessageId, acceptedAt, lastError FROM quoteNotifications WHERE id = ?", [validation.notificationId]);
      expect(state[0].status, state[0].lastError ?? "provider acceptance not established").toBe("accepted");
      expect(state[0].providerMessageId).toBeTruthy();
      writeFileSync(validationPath, JSON.stringify({ ...validation, notificationStatus: state[0].status, providerAccepted: true, providerMessageId: state[0].providerMessageId, acceptedAt: state[0].acceptedAt, inboxDeliveryConfirmed: false }, null, 2) + "\n");
    } finally { await connection.end(); }
  }, 30_000);
});
