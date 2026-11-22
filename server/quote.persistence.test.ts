import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getTableName } from "drizzle-orm";
const factory = vi.hoisted(() => ({ drizzle: vi.fn() }));
vi.mock("drizzle-orm/mysql2", () => ({ drizzle: factory.drizzle }));
const tableName = (table: unknown) => getTableName(table as Parameters<typeof getTableName>[0]);
let lead: Record<string, unknown>; let committed: unknown[]; let writes: { table: string; values: unknown }[]; let failSheet: boolean; let existingSheet: boolean;
const request = { name: "Mock Lead", phone: "+01 (928) 555-0100", projectType: "residential-driveway" as const, email: null, details: "", location: "", submissionId: "4db8682d-5bdc-4e6e-9fa0-505b85f8a0b4" };
beforeEach(() => {
  vi.resetModules(); vi.stubEnv("DATABASE_URL", "mysql://mock-only"); vi.stubEnv("LEAD_NOTIFICATION_RECIPIENTS", "");
  committed = []; writes = []; failSheet = false; existingSheet = false;
  lead = { ...request, id: 17, submittedAtMs: Date.parse("2026-11-22T19:51:53Z") };
  const tx = {
    insert: (table: unknown) => ({ values: (values: unknown) => {
      const name = tableName(table);
      if (name === "quoteSheetAppends" && failSheet) throw new Error("Mock Sheets intent write failed");
      writes.push({ table: name, values }); return Object.assign(Promise.resolve(), { onDuplicateKeyUpdate: () => Promise.resolve() });
    } }),
    select: () => ({ from: (table: unknown) => ({ where: () => ({ limit: () => ({ for: async () => tableName(table) === "quoteRequests" ? [lead] : tableName(table) === "quoteSheetAppends" && existingSheet ? [{ id: "existing-sheet-intent" }] : [] }) }) }) }),
  };
  factory.drizzle.mockReturnValue({ transaction: async (callback: (tx: unknown) => Promise<unknown>) => { const result = await callback(tx); committed = [...writes]; return result; } });
});
afterEach(() => vi.unstubAllEnvs());
describe("atomic spreadsheet intent persistence", () => {
  it("stores quote and both delivery intents in one transaction with the original row values", async () => {
    const { createQuoteRequest } = await import("./db"); expect(await createQuoteRequest(request)).toEqual({ id: 17 });
    expect(committed).toHaveLength(3); expect(writes.map(write => write.table)).toEqual(["quoteRequests", "quoteNotifications", "quoteSheetAppends"]);
    const sheet = writes[2].values as { valuesJson: string; metadataId: number }; expect(JSON.parse(sheet.valuesJson)).toEqual(["2026-11-22T19:51:53.000Z", "Grand Canyon State Paving", "Mock Lead", "+01 (928) 555-0100", "", "Driveway", ""]); expect(sheet.metadataId).toBeGreaterThan(0);
  });
  it("does not commit a quote if its Sheets-intent write fails", async () => { failSheet = true; const { createQuoteRequest } = await import("./db"); await expect(createQuoteRequest(request)).rejects.toThrow("Mock Sheets intent write failed"); expect(committed).toHaveLength(0); });
  it("does not backfill old leads when their old UUID is retried", async () => { lead.submittedAtMs = null; const { createQuoteRequest } = await import("./db"); await createQuoteRequest(request); expect(writes.some(write => write.table === "quoteSheetAppends")).toBe(false); });
  it("does not create another intent for a retried new lead", async () => { existingSheet = true; const { createQuoteRequest } = await import("./db"); await createQuoteRequest(request); expect(writes.some(write => write.table === "quoteSheetAppends")).toBe(false); });
});
