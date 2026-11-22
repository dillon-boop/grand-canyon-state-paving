import { z } from "zod";
import type { QuoteRequest } from "../drizzle/schema";

export const REQUIRED_ADMIN_EMAIL = "dillon@ajaxdigital.com";
export const SAFE_RETRY_WINDOW_MS = 23 * 60 * 60 * 1000;
export const EMAIL_TIMEOUT_MS = 8_000;

export class EmailError extends Error {
  constructor(message: string, public retryable: boolean, public uncertain = false) {
    super(message);
  }
}

export function notificationRecipients(extra = process.env.LEAD_NOTIFICATION_RECIPIENTS ?? "") {
  const recipients = [REQUIRED_ADMIN_EMAIL, ...extra.split(/[,;\n]+/).map(v => v.trim().toLowerCase()).filter(Boolean)];
  if (recipients.some(value => !z.email().safeParse(value).success)) {
    throw new Error("LEAD_NOTIFICATION_RECIPIENTS contains an invalid email address.");
  }
  return Array.from(new Set(recipients));
}

export function emailConfiguration() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.LEAD_EMAIL_FROM?.trim();
  const senderAddress = from?.match(/<([^<>]+)>$/)?.[1] ?? from;
  if (!apiKey || !from) throw new EmailError("Email not configured: add RESEND_API_KEY and LEAD_EMAIL_FROM.", false);
  if (!apiKey.startsWith("re_") || /[\r\n]/.test(from) || !z.email().safeParse(senderAddress).success) {
    throw new EmailError("Email credentials or sender format are invalid.", false);
  }
  return { apiKey, from };
}

const labels: Record<QuoteRequest["projectType"], string> = {
  "residential-driveway": "Driveway", "commercial-lot": "Parking Lot", "private-road": "Road",
  "farm-access": "Farm access", other: "Other",
};

export function buildEmailPayload(lead: QuoteRequest, recipient: string, from: string) {
  return {
    from,
    to: [recipient],
    subject: `Grand Canyon State Paving — new quote request #${lead.id}`,
    text: [
      "New quote request — Grand Canyon State Paving",
      "Website: https://www.gcstatepaving.com",
      `Lead reference: ${lead.id}`,
      `Name: ${lead.name}`,
      `Phone: ${lead.phone}`,
      `Project type: ${labels[lead.projectType]}`,
      "",
      "The lead is stored in this website's database.",
      "Admin status and retries: https://www.gcstatepaving.com/admin/leads",
      "An accepted email is not proof of inbox delivery. No CRM enrichment was performed.",
    ].join("\n"),
  };
}

export async function sendLeadEmail(id: string, payload: string): Promise<string> {
  const { apiKey } = emailConfiguration();
  let response: Response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": `gcstatepaving/quote/${id}` },
      body: payload,
      signal: AbortSignal.timeout(EMAIL_TIMEOUT_MS),
    });
  } catch {
    throw new EmailError("Email provider response was unavailable; safe retry is queued.", true, true);
  }
  const result = await response.json().catch(() => null) as { id?: string; name?: string } | null;
  if (!response.ok) {
    if (result?.name === "invalid_idempotent_request") throw new EmailError("Provider payload conflict; review before resending.", false, true);
    // Never log provider response bodies: they may echo credentials or lead data.
    throw new EmailError(`Email provider rejected the request (HTTP ${response.status}).`, response.status === 429 || response.status >= 500 || result?.name === "concurrent_idempotent_requests", response.status >= 500);
  }
  if (!result?.id || typeof result.id !== "string" || result.id.length > 128) throw new EmailError("Provider acceptance could not be verified; safe retry is queued.", true, true);
  return result.id;
}
