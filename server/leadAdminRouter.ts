import { z } from "zod";
import { adminProcedure, router } from "./_core/trpc";
import { adminLeadPage, retryNotification, workerStatus } from "./leadStore";
import { deliverNotification } from "./leadNotifications";
import { emailConfiguration, notificationRecipients } from "./leadEmail";
import { LEAD_SPREADSHEET_ID, sheetsConfiguration } from "./leadSheets";
import { retrySheetAppend } from "./leadSheetStore";
import { deliverSheetAppend } from "./leadSheetDispatcher";

export const leadAdminRouter = router({
  list: adminProcedure.input(z.object({ page: z.number().int().min(0).max(10_000).default(0) })).query(({ input }) => adminLeadPage(input.page)),
  status: adminProcedure.query(async () => {
    let emailReady = false; let emailError: string | null = null;
    try { emailConfiguration(); emailReady = true; } catch { emailError = "Configure a valid RESEND_API_KEY and verified LEAD_EMAIL_FROM before emails can be accepted."; }
    let recipients: string[] = [];
    try { recipients = notificationRecipients(); } catch { emailError = "LEAD_NOTIFICATION_RECIPIENTS contains an invalid email address."; }
    let sheetsReady = false; let sheetsError: string | null = null;
    try { sheetsConfiguration(); sheetsReady = true; } catch { sheetsError = "Configure protected renewable GOOGLE_SHEETS_CREDENTIALS_JSON for an existing spreadsheet editor. Session access is not website runtime access."; }
    return { emailReady, emailError, recipients, sheetsReady, sheetsError, sheetsDestination: `${LEAD_SPREADSHEET_ID} / Sheet1 / A:G`, worker: await workerStatus() };
  }),
  retry: adminProcedure.input(z.object({ notificationId: z.string().uuid() })).mutation(async ({ input, ctx }) => {
    const result = await retryNotification(input.notificationId);
    if (result.queued) { console.info(`[Lead notification] Admin ${ctx.user.id} requested a safe retry for ${input.notificationId}.`); await deliverNotification(input.notificationId); }
    return result;
  }),
  retrySheet: adminProcedure.input(z.object({ appendId: z.string().uuid() })).mutation(async ({ input, ctx }) => {
    const result = await retrySheetAppend(input.appendId);
    if (result.queued) { console.info(`[Lead Sheets] Admin ${ctx.user.id} requested a duplicate-safe retry for ${input.appendId}.`); await deliverSheetAppend(input.appendId); }
    return result;
  }),
});
