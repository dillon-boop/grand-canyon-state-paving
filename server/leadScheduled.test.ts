import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Request, Response } from "express";
const mocks = vi.hoisted(() => ({ authenticateRequest: vi.fn(), workerStatus: vi.fn(), recordWorkerRun: vi.fn(), dispatchNotifications: vi.fn(), dispatchSheetAppends: vi.fn() }));
vi.mock("./_core/sdk", () => ({ sdk: { authenticateRequest: mocks.authenticateRequest } }));
vi.mock("./leadStore", () => mocks);
vi.mock("./leadNotifications", () => mocks);
vi.mock("./leadSheetDispatcher", () => mocks);
import { leadRetryHandler, registerLeadScheduledRoutes } from "./leadScheduled";
const req = { body: { taskUid: "attacker", quoteId: 99 } } as Request;
const response = () => { const res = { status: vi.fn(), json: vi.fn() }; res.status.mockReturnValue(res); res.json.mockReturnValue(res); return res; };
beforeEach(() => { vi.resetAllMocks(); mocks.authenticateRequest.mockResolvedValue({ isCron: true, taskUid: "legitimate" }); mocks.workerStatus.mockResolvedValue({ scheduleCronTaskUid: "legitimate" }); mocks.dispatchNotifications.mockResolvedValue({ processed: 1, accepted: 1 }); mocks.recordWorkerRun.mockResolvedValue(undefined); });

describe("project-owned lead retry callback", () => {
  it("mounts only the supported scheduled path", () => { const post = vi.fn(); registerLeadScheduledRoutes({ post } as never); expect(post).toHaveBeenCalledWith("/api/scheduled/lead-notifications", leadRetryHandler); });
  it("rejects anonymous callers", async () => { mocks.authenticateRequest.mockRejectedValue(new Error("bad cookie")); const res = response(); await leadRetryHandler(req, res as unknown as Response); expect(res.status).toHaveBeenCalledWith(403); expect(mocks.workerStatus).not.toHaveBeenCalled(); });
  it("rejects ordinary logged-in users, including admins", async () => { mocks.authenticateRequest.mockResolvedValue({ role: "admin" }); const res = response(); await leadRetryHandler(req, res as unknown as Response); expect(res.status).toHaveBeenCalledWith(403); expect(mocks.dispatchNotifications).not.toHaveBeenCalled(); });
  it("never uses a task identity supplied in the body", async () => { const res = response(); await leadRetryHandler(req, res as unknown as Response); expect(mocks.dispatchNotifications).toHaveBeenCalledWith(undefined, 5); expect(mocks.dispatchSheetAppends).toHaveBeenCalledWith(undefined, 2); expect(mocks.recordWorkerRun).toHaveBeenCalledWith("legitimate", null); });
  it("ignores orphaned or another project's schedule", async () => { mocks.workerStatus.mockResolvedValue({ scheduleCronTaskUid: "another-project-task" }); const res = response(); await leadRetryHandler(req, res as unknown as Response); expect(res.json).toHaveBeenCalledWith({ ok: true, skipped: "orphan" }); expect(mocks.dispatchNotifications).not.toHaveBeenCalled(); });
  it("returns sanitized JSON on worker failure for platform retries", async () => { mocks.dispatchNotifications.mockRejectedValue(new Error("private SQL or provider detail")); const res = response(); await leadRetryHandler(req, res as unknown as Response); expect(res.status).toHaveBeenCalledWith(500); expect(JSON.stringify(res.json.mock.calls)).not.toContain("private SQL"); });
});
