import { buildEmailPayload, emailConfiguration, EmailError, SAFE_RETRY_WINDOW_MS, sendLeadEmail } from "./leadEmail";
import { claimNotification, dueNotifications, finishNotification, notificationLead, prepareNotification } from "./leadStore";

export const MAX_AUTOMATIC_ATTEMPTS = 8;
export const retryDelay = (attempt: number) => Math.min(60_000 * 2 ** Math.max(0, attempt - 1), 3_600_000);

export async function deliverNotification(id: string) {
  const job = await claimNotification(id);
  if (!job || !job.leaseToken) return "skipped";
  const lease = job.leaseToken;
  const now = Date.now();
  if (job.firstAttemptAt !== null && now - job.firstAttemptAt >= SAFE_RETRY_WINDOW_MS) {
    await finishNotification(id, lease, { status: "needs-review", lastError: "Safe provider deduplication window expired. Review the provider record before any resend." });
    return "needs-review";
  }
  try {
    const { from } = emailConfiguration();
    const payload = job.payload ?? JSON.stringify(buildEmailPayload(await notificationLead(job.quoteRequestId), job.recipient, from));
    if (!await prepareNotification(id, lease, payload, job.firstAttemptAt ?? now)) return "skipped";
    const messageId = await sendLeadEmail(id, payload);
    // A DB error here leaves an expiring lease. Recovery repeats the identical
    // provider key/payload, rather than inventing a new email identity.
    await finishNotification(id, lease, { status: "accepted", providerMessageId: messageId, acceptedAt: Date.now(), lastError: null });
    return "accepted";
  } catch (error) {
    // Storage failures leave the lease for recovery; do not disguise them as a provider rejection.
    if (!(error instanceof EmailError)) throw error;
    const exhausted = job.attempts + 1 >= MAX_AUTOMATIC_ATTEMPTS;
    const status = error.uncertain && !error.retryable ? "needs-review" : !error.retryable || exhausted ? "failed" : "pending";
    await finishNotification(id, lease, { status, availableAt: now + retryDelay(job.attempts + 1), lastError: error.message });
    return status;
  }
}

export async function dispatchNotifications(quoteId?: number, limit = 10) {
  const due = await dueNotifications(quoteId, limit);
  const results: string[] = [];
  // Bounded serial processing respects provider rate limits and platform timeout.
  for (const job of due) results.push(await deliverNotification(job.id));
  return { processed: results.length, accepted: results.filter(value => value === "accepted").length };
}
