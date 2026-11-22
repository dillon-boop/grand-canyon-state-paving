import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ claimSheetAppend: vi.fn(), dueSheetAppends: vi.fn(), finishSheetAppend: vi.fn(), appendStoredLead: vi.fn() }));
vi.mock("./leadSheetStore", () => mocks);
vi.mock("./leadSheets", async original => ({ ...await original<typeof import("./leadSheets")>(), appendStoredLead: mocks.appendStoredLead }));
import { deliverSheetAppend, dispatchSheetAppends } from "./leadSheetDispatcher";
import { SheetsError } from "./leadSheets";
const job = { id: "id", leaseToken: "lease", attempts: 1, valuesJson: "frozen", metadataId: 123 };
beforeEach(() => { vi.resetAllMocks(); mocks.claimSheetAppend.mockResolvedValue(job); mocks.appendStoredLead.mockResolvedValue("appended"); mocks.finishSheetAppend.mockResolvedValue(undefined); mocks.dueSheetAppends.mockResolvedValue([{ id: "id" }]); });
describe("durable spreadsheet dispatcher", () => {
  it("does not send unclaimed or completed work", async () => { mocks.claimSheetAppend.mockResolvedValue(null); expect(await deliverSheetAppend("id")).toBe("skipped"); expect(mocks.appendStoredLead).not.toHaveBeenCalled(); });
  it("records confirmed append only after the atomic provider operation", async () => { expect(await deliverSheetAppend("id")).toBe("appended"); expect(mocks.appendStoredLead).toHaveBeenCalledWith(job); expect(mocks.finishSheetAppend).toHaveBeenCalledWith("id", "lease", expect.objectContaining({ status: "appended" })); });
  it("queues transient failure and preserves the frozen identity and row", async () => { mocks.appendStoredLead.mockRejectedValue(new SheetsError("transient", true)); expect(await deliverSheetAppend("id")).toBe("pending"); expect(mocks.finishSheetAppend).toHaveBeenCalledWith("id", "lease", expect.objectContaining({ status: "pending", lastError: "transient" })); });
  it("makes missing credentials visible without changing the lead", async () => { mocks.appendStoredLead.mockRejectedValue(new SheetsError("not configured", false)); expect(await deliverSheetAppend("id")).toBe("failed"); });
  it("makes marker collisions review-only", async () => { mocks.appendStoredLead.mockRejectedValue(new SheetsError("collision", false, true)); expect(await deliverSheetAppend("id")).toBe("needs-review"); });
  it("retains the lease when DB status persistence fails after append, enabling marker recovery", async () => { mocks.finishSheetAppend.mockRejectedValue(new Error("DB unavailable")); await expect(deliverSheetAppend("id")).rejects.toThrow("DB unavailable"); expect(mocks.finishSheetAppend).toHaveBeenCalledTimes(1); });
  it("bounds automatic retries and processing", async () => { mocks.claimSheetAppend.mockResolvedValue({ ...job, attempts: 8 }); mocks.appendStoredLead.mockRejectedValue(new SheetsError("transient", true)); expect(await deliverSheetAppend("id")).toBe("failed"); mocks.appendStoredLead.mockResolvedValue("appended"); expect(await dispatchSheetAppends(17, 1)).toEqual({ sheetsProcessed: 1, sheetsAppended: 1 }); expect(mocks.dueSheetAppends).toHaveBeenCalledWith(17, 1); });
});
