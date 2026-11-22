import { importPKCS8, SignJWT } from "jose";
import { z } from "zod";
import type { QuoteRequest, QuoteSheetAppend } from "../drizzle/schema";

export const LEAD_SPREADSHEET_ID = "1GM26ZSJNKM3m9R2m4yAazrl9np-hrq47YZmfiZJfbLU";
export const LEAD_SHEET_ID = 0;
export const LEAD_SHEET_NAME = "Sheet1";
export const LEAD_SHEET_HEADERS = ["Date", "Account", "Name", "Phone", "Email", "Service", "Notes"];
export const LEAD_METADATA_KEY = "gcstatepaving_website_lead";
const SHEETS_SCOPE = "https://www.googleapis.com/auth/spreadsheets";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const API_ROOT = `https://sheets.googleapis.com/v4/spreadsheets/${LEAD_SPREADSHEET_ID}`;

export class SheetsError extends Error {
  constructor(message: string, public retryable: boolean, public review = false) { super(message); }
}

const credentialSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("authorized_user"), client_id: z.string().min(1), client_secret: z.string().min(1), refresh_token: z.string().min(1) }),
  z.object({ type: z.literal("service_account"), client_email: z.email(), private_key: z.string().min(1) }),
]);

export function sheetsConfiguration() {
  const raw = process.env.GOOGLE_SHEETS_CREDENTIALS_JSON;
  if (!raw) throw new SheetsError("Sheets not configured: add protected GOOGLE_SHEETS_CREDENTIALS_JSON for an existing editor.", false);
  try { return credentialSchema.parse(JSON.parse(raw)); }
  catch { throw new SheetsError("Google Sheets runtime credentials are invalid. Use renewable OAuth credentials or an already-authorized service account.", false); }
}

async function googleRequest(url: string, options?: RequestInit) {
  try { return await fetch(url, { ...options, signal: AbortSignal.timeout(4_000) }); }
  catch { throw new SheetsError("Google response was unavailable; the stored lead is retained for duplicate-safe retry.", true); }
}

export async function sheetsAccessToken() {
  const credentials = sheetsConfiguration();
  const body = new URLSearchParams();
  if (credentials.type === "authorized_user") {
    body.set("grant_type", "refresh_token"); body.set("client_id", credentials.client_id);
    body.set("client_secret", credentials.client_secret); body.set("refresh_token", credentials.refresh_token);
  } else {
    let assertion: string;
    try {
      const key = await importPKCS8(credentials.private_key, "RS256");
      assertion = await new SignJWT({ scope: SHEETS_SCOPE }).setProtectedHeader({ alg: "RS256", typ: "JWT" })
        .setIssuer(credentials.client_email).setAudience(TOKEN_URL).setIssuedAt().setExpirationTime("5m").sign(key);
    } catch { throw new SheetsError("Google service-account signing credential is invalid.", false); }
    body.set("grant_type", "urn:ietf:params:oauth:grant-type:jwt-bearer"); body.set("assertion", assertion);
  }
  const response = await googleRequest(TOKEN_URL, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
  const result = await response.json().catch(() => null) as { access_token?: string } | null;
  if (!response.ok || !result?.access_token) throw new SheetsError(`Google runtime authorization failed (HTTP ${response.status}); reauthorize the existing editor.`, response.status === 429 || response.status >= 500);
  return result.access_token;
}

const labels: Record<QuoteRequest["projectType"], string> = { "residential-driveway": "Driveway", "commercial-lot": "Parking Lot", "private-road": "Road", "farm-access": "Farm access", other: "Other" };
export function sheetRowValues(lead: QuoteRequest) {
  if (lead.submittedAtMs === null || lead.submittedAtMs === undefined) throw new Error("Historical leads must not be backfilled.");
  return [new Date(lead.submittedAtMs).toISOString(), "Grand Canyon State Paving", lead.name, lead.phone, lead.email ?? "", labels[lead.projectType], lead.details ?? ""];
}

export function sheetAppendBatch(job: Pick<QuoteSheetAppend, "id" | "metadataId" | "valuesJson">) {
  const values = JSON.parse(job.valuesJson) as unknown;
  if (!Array.isArray(values) || values.length !== 7 || values.some(value => typeof value !== "string")) throw new SheetsError("Stored Sheets row is invalid; review required.", false, true);
  return { requests: [
    { appendCells: { sheetId: LEAD_SHEET_ID, rows: [{ values: values.map(value => ({ userEnteredValue: { stringValue: value } })) }], fields: "userEnteredValue" } },
    { createDeveloperMetadata: { developerMetadata: { metadataId: job.metadataId, metadataKey: LEAD_METADATA_KEY, metadataValue: job.id, visibility: "DOCUMENT", location: { sheetId: LEAD_SHEET_ID } } } },
  ] };
}

async function authorizedRequest(path: string, token: string, options?: RequestInit) {
  const response = await googleRequest(API_ROOT + path, { ...options, headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...options?.headers } });
  return response;
}

export async function verifySheetTarget(token: string) {
  const tabs = await authorizedRequest("?fields=sheets.properties(sheetId,title)", token);
  if (!tabs.ok) throw new SheetsError(`Cannot access the authorized spreadsheet (HTTP ${tabs.status}).`, tabs.status === 429 || tabs.status >= 500);
  const metadata = await tabs.json() as { sheets?: { properties?: { sheetId: number; title: string } }[] };
  if (!metadata.sheets?.some(sheet => sheet.properties?.sheetId === LEAD_SHEET_ID && sheet.properties.title === LEAD_SHEET_NAME)) throw new SheetsError("The requested Sheet1 tab does not match gid 0; no spreadsheet changes made.", false);
  const headerResponse = await authorizedRequest("/values/Sheet1!A1%3AG1?valueRenderOption=UNFORMATTED_VALUE", token);
  if (!headerResponse.ok) throw new SheetsError(`Cannot verify spreadsheet headers (HTTP ${headerResponse.status}).`, headerResponse.status === 429 || headerResponse.status >= 500);
  const headers = await headerResponse.json() as { values?: string[][] };
  if (JSON.stringify(headers.values?.[0]) !== JSON.stringify(LEAD_SHEET_HEADERS)) throw new SheetsError("Sheet1 headers differ from the approved A:G columns; no spreadsheet changes made.", false);
}

async function existingAppend(job: Pick<QuoteSheetAppend, "id" | "metadataId">, token: string) {
  const response = await authorizedRequest(`/developerMetadata/${job.metadataId}`, token);
  if (response.status === 404) return false;
  if (!response.ok) throw new SheetsError(`Sheets duplicate-marker lookup failed (HTTP ${response.status}).`, response.status === 429 || response.status >= 500);
  const marker = await response.json() as { metadataId?: number; metadataKey?: string; metadataValue?: string; visibility?: string; location?: { sheetId?: number } };
  if (marker.metadataId !== job.metadataId || marker.metadataKey !== LEAD_METADATA_KEY || marker.metadataValue !== job.id || marker.visibility !== "DOCUMENT" || marker.location?.sheetId !== LEAD_SHEET_ID) {
    throw new SheetsError("Spreadsheet duplicate-marker collision; review required before any append.", false, true);
  }
  return true;
}

export async function appendStoredLead(job: QuoteSheetAppend) {
  const token = await sheetsAccessToken();
  if (await existingAppend(job, token)) return "already-appended";
  await verifySheetTarget(token);
  const response = await authorizedRequest(":batchUpdate", token, { method: "POST", body: JSON.stringify(sheetAppendBatch(job)) });
  // Atomic duplicate-marker creation means even a concurrent or timed-out batch
  // cannot append twice. Reconcile our marker, never search other sites' rows.
  if (!response.ok) {
    if (await existingAppend(job, token)) return "already-appended";
    throw new SheetsError(`Spreadsheet append was not confirmed (HTTP ${response.status}).`, response.status === 429 || response.status >= 500);
  }
  if (!await existingAppend(job, token)) throw new SheetsError("Spreadsheet append marker was not confirmed; safe retry is queued.", true);
  return "appended";
}
