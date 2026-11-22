import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { decodeJwt, exportPKCS8, generateKeyPair } from "jose";
import { appendStoredLead, LEAD_METADATA_KEY, LEAD_SHEET_HEADERS, LEAD_SPREADSHEET_ID, sheetAppendBatch, sheetRowValues, sheetsAccessToken, sheetsConfiguration } from "./leadSheets";
import type { QuoteRequest, QuoteSheetAppend } from "../drizzle/schema";
const lead = { submittedAtMs: Date.parse("2026-11-22T19:51:53.000Z"), name: "=Literal Name", phone: "+01 (928) 555-0100", email: null, details: "", projectType: "residential-driveway" } as QuoteRequest;
const job = { id: "4db8682d-5bdc-4e6e-9fa0-505b85f8a0b4", metadataId: 12345, valuesJson: JSON.stringify(sheetRowValues(lead)) } as QuoteSheetAppend;
const fetchMock = vi.fn();
const marker = { metadataId: job.metadataId, metadataKey: LEAD_METADATA_KEY, metadataValue: job.id, visibility: "DOCUMENT", location: { sheetId: 0 } };
const response = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status });
let rows: number; let committed: boolean; let loseResponse: boolean;
beforeEach(() => {
  vi.stubEnv("GOOGLE_SHEETS_CREDENTIALS_JSON", JSON.stringify({ type: "authorized_user", client_id: "unit-client", client_secret: "unit-secret", refresh_token: "unit-refresh" }));
  vi.stubGlobal("fetch", fetchMock); fetchMock.mockReset(); rows = 0; committed = false; loseResponse = false;
  fetchMock.mockImplementation(async (url: string, options?: RequestInit) => {
    if (url === "https://oauth2.googleapis.com/token") return response({ access_token: "unit-access" });
    expect(url).toContain(`sheets.googleapis.com/v4/spreadsheets/${LEAD_SPREADSHEET_ID}`);
    if (url.includes("/developerMetadata/")) return response(committed ? marker : {}, committed ? 200 : 404);
    if (url.includes("?fields=")) return response({ sheets: [{ properties: { sheetId: 0, title: "Sheet1" } }] });
    if (url.includes("/values/")) return response({ values: [LEAD_SHEET_HEADERS] });
    if (url.endsWith(":batchUpdate")) {
      const body = JSON.parse(options?.body as string); expect(body.requests).toHaveLength(2);
      if (committed) return response({ error: "duplicate id" }, 400);
      rows += 1; committed = true;
      if (loseResponse) { loseResponse = false; throw new Error("Mock response lost after atomic commit"); }
      return response({ spreadsheetId: LEAD_SPREADSHEET_ID });
    }
    throw new Error("Unexpected mock API request");
  });
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

describe("authenticated duplicate-safe Sheet1 appends", () => {
  it("maps A:G using only submitted values with stable submission time and exact phone text", () => { expect(sheetRowValues(lead)).toEqual(["2026-11-22T19:51:53.000Z", "Grand Canyon State Paving", "=Literal Name", "+01 (928) 555-0100", "", "Driveway", ""]); });
  it("does not backfill a historical lead", () => { expect(() => sheetRowValues({ ...lead, submittedAtMs: null })).toThrow("Historical"); });
  it("writes exactly seven literal string cells with no formula, sharing, header-update or row-overwrite operation", () => {
    const batch = sheetAppendBatch({ ...job, valuesJson: JSON.stringify(["=SUM(1,2)", "+Account", "-Name", "00123", "@email", "Service", "=Notes"]) });
    const cells = batch.requests[0].appendCells!.rows[0].values;
    expect(cells).toHaveLength(7); expect(cells[3].userEnteredValue.stringValue).toBe("00123");
    expect(JSON.stringify(batch)).not.toMatch(/formulaValue|updateCells|permissions|addSheet|delete/);
    expect(batch.requests[0].appendCells!.fields).toBe("userEnteredValue"); expect(batch.requests[0].appendCells!.sheetId).toBe(0);
    expect(batch.requests[1].createDeveloperMetadata!.developerMetadata).toEqual(marker);
  });
  it("does not treat a task-session access token as renewable runtime credentials", () => {
    vi.stubEnv("GOOGLE_SHEETS_CREDENTIALS_JSON", ""); vi.stubEnv("GOOGLE_WORKSPACE_CLI_TOKEN", "task-only-token"); expect(() => sheetsConfiguration()).toThrow("not configured");
  });
  it("refreshes existing-editor OAuth authorization server-side", async () => {
    expect(await sheetsAccessToken()).toBe("unit-access"); const request = fetchMock.mock.calls[0][1]; expect(request.body.get("grant_type")).toBe("refresh_token"); expect(request.body.get("refresh_token")).toBe("unit-refresh");
  });
  it("signs an already-authorized service account with Sheets-only scope and no user impersonation", async () => {
    const { privateKey } = await generateKeyPair("RS256", { extractable: true }); const pem = await exportPKCS8(privateKey);
    vi.stubEnv("GOOGLE_SHEETS_CREDENTIALS_JSON", JSON.stringify({ type: "service_account", client_email: "unit@example.iam.gserviceaccount.com", private_key: pem }));
    await sheetsAccessToken(); const claims = decodeJwt(fetchMock.mock.calls[0][1].body.get("assertion")); expect(claims.scope).toBe("https://www.googleapis.com/auth/spreadsheets"); expect(claims).not.toHaveProperty("sub");
  });
  it("confirms the exact tab and approved headers before one atomic append", async () => { expect(await appendStoredLead(job)).toBe("appended"); expect(rows).toBe(1); });
  it("recovers a committed-but-lost response by its original marker without a duplicate row", async () => {
    loseResponse = true; await expect(appendStoredLead(job)).rejects.toMatchObject({ retryable: true }); expect(await appendStoredLead(job)).toBe("already-appended"); expect(rows).toBe(1);
  });
  it("deduplicates concurrent retries with the same immutable marker", async () => { await Promise.all([appendStoredLead(job), appendStoredLead(job)]); expect(rows).toBe(1); });
  it("does not confuse a foreign marker with this website's append", async () => {
    fetchMock.mockImplementation(async (url: string) => url.includes("/developerMetadata/") ? response({ ...marker, metadataValue: "foreign-lead" }) : response({ access_token: "unit-access" }));
    await expect(appendStoredLead(job)).rejects.toMatchObject({ review: true }); expect(rows).toBe(0);
  });
  it("fails closed on changed headers, without changing them", async () => {
    const original = fetchMock.getMockImplementation()!; fetchMock.mockImplementation(async (url, options) => url.includes("/values/") ? response({ values: [["Different headers"]] }) : original(url, options));
    await expect(appendStoredLead(job)).rejects.toThrow("headers differ"); expect(rows).toBe(0);
  });
  it("fails closed if gid 0 is not Sheet1", async () => {
    const original = fetchMock.getMockImplementation()!; fetchMock.mockImplementation(async (url, options) => url.includes("?fields=") ? response({ sheets: [{ properties: { sheetId: 0, title: "Other tab" } }] }) : original(url, options));
    await expect(appendStoredLead(job)).rejects.toThrow("does not match"); expect(rows).toBe(0);
  });
  it("never treats a denied marker lookup as absence or success", async () => {
    const original = fetchMock.getMockImplementation()!; fetchMock.mockImplementation(async (url, options) => url.includes("/developerMetadata/") ? response({ privateError: "not logged" }, 403) : original(url, options));
    await expect(appendStoredLead(job)).rejects.toThrow("HTTP 403"); expect(rows).toBe(0);
  });
  it("retains a transient failure for safe retry and never invents another destination", async () => { fetchMock.mockResolvedValue(response({}, 503)); await expect(appendStoredLead(job)).rejects.toMatchObject({ retryable: true }); expect(rows).toBe(0); });
  it("rejects malformed credential JSON and stored row shapes without exposing details", () => { vi.stubEnv("GOOGLE_SHEETS_CREDENTIALS_JSON", "private malformed data"); expect(() => sheetsConfiguration()).toThrow("invalid"); expect(() => sheetAppendBatch({ ...job, valuesJson: "[1]" })).toThrow("invalid"); });
});
