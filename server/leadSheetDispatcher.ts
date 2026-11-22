import { appendStoredLead, SheetsError } from "./leadSheets";
import { claimSheetAppend, dueSheetAppends, finishSheetAppend } from "./leadSheetStore";
import { retryDelay } from "./leadNotifications";

export async function deliverSheetAppend(id: string) {
  const job = await claimSheetAppend(id);
  if (!job?.leaseToken) return "skipped";
  try {
    await appendStoredLead(job);
    await finishSheetAppend(id, job.leaseToken, { status: "appended", appendedAt: Date.now(), lastError: null });
    return "appended";
  } catch (error) {
    // DB failures leave the lease for marker-based recovery, without reverting a lead.
    if (!(error instanceof SheetsError)) throw error;
    const status = error.review ? "needs-review" : error.retryable && job.attempts < 8 ? "pending" : "failed";
    await finishSheetAppend(id, job.leaseToken, { status, lastError: error.message, availableAt: Date.now() + retryDelay(job.attempts) });
    return status;
  }
}

export async function dispatchSheetAppends(quoteId?: number, limit = 2) {
  const jobs = await dueSheetAppends(quoteId, limit); const results: string[] = [];
  for (const job of jobs) results.push(await deliverSheetAppend(job.id));
  return { sheetsProcessed: results.length, sheetsAppended: results.filter(result => result === "appended").length };
}
