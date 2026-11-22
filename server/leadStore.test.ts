import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ getDb: vi.fn() }));
vi.mock("./db", () => ({ getDb: mocks.getDb }));
import { claimNotification, retryNotification, requiredDb } from "./leadStore";
import { SAFE_RETRY_WINDOW_MS } from "./leadEmail";
let job: Record<string, unknown>;
let update: ReturnType<typeof vi.fn>;
function fakeDb(affectedRows = 1) {
  update = vi.fn().mockReturnValue({ set: vi.fn().mockReturnValue({ where: vi.fn().mockResolvedValue([{ affectedRows }]) }) });
  return { select: vi.fn().mockReturnValue({ from: vi.fn().mockReturnValue({ where: vi.fn().mockReturnValue({ limit: vi.fn().mockImplementation(async () => [job]) }) }) }), update };
}
beforeEach(() => { vi.resetAllMocks(); job = { id: "id", status: "failed", firstAttemptAt: null }; mocks.getDb.mockResolvedValue(fakeDb()); });
afterEach(() => { vi.unstubAllEnvs(); });

describe("notification repository guards", () => {
  it("fails loudly when storage is unavailable", async () => { mocks.getDb.mockResolvedValue(null); await expect(requiredDb()).rejects.toThrow("unavailable"); });
  it("never requeues an accepted email", async () => { job.status = "accepted"; expect(await retryNotification("id")).toEqual({ queued: false, reason: "already-accepted" }); expect(update).not.toHaveBeenCalled(); });
  it("never blindly resends after expiry or a provider conflict", async () => {
    job.firstAttemptAt = Date.now() - SAFE_RETRY_WINDOW_MS; await expect(retryNotification("id")).rejects.toMatchObject({ code: "CONFLICT" }); expect(update).not.toHaveBeenCalled();
    job.firstAttemptAt = null; job.status = "needs-review"; await expect(retryNotification("id")).rejects.toMatchObject({ code: "CONFLICT" });
  });
  it("permits safe manual retry after a configuration failure", async () => { expect(await retryNotification("id")).toEqual({ queued: true, reason: "queued" }); });
  it("does not race an active worker or resurrect a concurrently accepted email", async () => { mocks.getDb.mockResolvedValue(fakeDb(0)); expect(await retryNotification("id")).toEqual({ queued: false, reason: "in-progress" }); });
  it("only returns a lease to the worker that atomically claimed the row", async () => { mocks.getDb.mockResolvedValue(fakeDb(0)); expect(await claimNotification("id")).toBeNull(); });
});
