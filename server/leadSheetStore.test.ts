import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ requiredDb: vi.fn() }));
vi.mock("./leadStore", () => mocks);
import { claimSheetAppend, retrySheetAppend } from "./leadSheetStore";
let job: Record<string, unknown>; let update: ReturnType<typeof vi.fn>;
function fakeDb(affectedRows = 1) {
  update = vi.fn().mockReturnValue({ set: vi.fn().mockReturnValue({ where: vi.fn().mockResolvedValue([{ affectedRows }]) }) });
  return { select: vi.fn().mockReturnValue({ from: vi.fn().mockReturnValue({ where: vi.fn().mockReturnValue({ limit: vi.fn().mockImplementation(async () => job ? [job] : []) }) }) }), update };
}
beforeEach(() => { vi.resetAllMocks(); job = { status: "failed" }; mocks.requiredDb.mockResolvedValue(fakeDb()); });
describe("spreadsheet retry repository", () => {
  it("never requeues a confirmed append", async () => { job.status = "appended"; expect(await retrySheetAppend("id")).toEqual({ queued: false, reason: "already-appended" }); expect(update).not.toHaveBeenCalled(); });
  it("blocks marker collisions from blind resending", async () => { job.status = "needs-review"; await expect(retrySheetAppend("id")).rejects.toMatchObject({ code: "CONFLICT" }); expect(update).not.toHaveBeenCalled(); });
  it("requeues eligible failed work without replacing the marker or payload", async () => { expect(await retrySheetAppend("id")).toEqual({ queued: true, reason: "queued" }); const fields = update.mock.results[0].value.set.mock.calls[0][0]; expect(fields).not.toHaveProperty("metadataId"); expect(fields).not.toHaveProperty("valuesJson"); });
  it("does not race an active worker or resurrect completed state", async () => { mocks.requiredDb.mockResolvedValue(fakeDb(0)); expect(await retrySheetAppend("id")).toEqual({ queued: false, reason: "in-progress" }); });
  it("does not send without an atomic lease", async () => { mocks.requiredDb.mockResolvedValue(fakeDb(0)); expect(await claimSheetAppend("id")).toBeNull(); });
});
