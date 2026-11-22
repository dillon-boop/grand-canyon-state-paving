import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";
const mocks = vi.hoisted(() => ({ adminLeadPage: vi.fn(), retryNotification: vi.fn(), workerStatus: vi.fn(), deliverNotification: vi.fn(), retrySheetAppend: vi.fn(), deliverSheetAppend: vi.fn() }));
vi.mock("./leadStore", () => mocks);
vi.mock("./leadNotifications", () => ({ deliverNotification: mocks.deliverNotification, dispatchNotifications: vi.fn() }));
vi.mock("./leadSheetStore", () => mocks);
vi.mock("./leadSheetDispatcher", () => ({ deliverSheetAppend: mocks.deliverSheetAppend, dispatchSheetAppends: vi.fn() }));
import { appRouter } from "./routers";
const notificationId = "4db8682d-5bdc-4e6e-9fa0-505b85f8a0b4";
const context = (role?: "admin" | "user") => ({ user: role ? { id: 1, role } : null, req: { headers: {} }, res: {} }) as TrpcContext;
beforeEach(() => { vi.clearAllMocks(); mocks.adminLeadPage.mockResolvedValue([]); mocks.workerStatus.mockResolvedValue(null); mocks.retryNotification.mockResolvedValue({ queued: true, reason: "queued" }); mocks.retrySheetAppend.mockResolvedValue({ queued: true, reason: "queued" }); });
describe("lead admin boundaries", () => {
  it.each([undefined, "user"] as const)("blocks %s from listing, status, email retry, and Sheets retry", async role => {
    const caller = appRouter.createCaller(context(role));
    await expect(caller.leadAdmin.list({ page: 0 })).rejects.toMatchObject({ code: "FORBIDDEN" }); await expect(caller.leadAdmin.status()).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.leadAdmin.retry({ notificationId })).rejects.toMatchObject({ code: "FORBIDDEN" }); await expect(caller.leadAdmin.retrySheet({ appendId: notificationId })).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(mocks.adminLeadPage).not.toHaveBeenCalled(); expect(mocks.retryNotification).not.toHaveBeenCalled(); expect(mocks.retrySheetAppend).not.toHaveBeenCalled();
  });
  it("permits bounded admin pagination", async () => { await appRouter.createCaller(context("admin")).leadAdmin.list({ page: 1 }); expect(mocks.adminLeadPage).toHaveBeenCalledWith(1); });
  it("dispatches only the selected eligible email notification", async () => { await appRouter.createCaller(context("admin")).leadAdmin.retry({ notificationId }); expect(mocks.retryNotification).toHaveBeenCalledWith(notificationId); expect(mocks.deliverNotification).toHaveBeenCalledWith(notificationId); });
  it("does not resend an already accepted email", async () => { mocks.retryNotification.mockResolvedValue({ queued: false, reason: "already-accepted" }); await appRouter.createCaller(context("admin")).leadAdmin.retry({ notificationId }); expect(mocks.deliverNotification).not.toHaveBeenCalled(); });
  it("dispatches only the selected eligible Sheets intent", async () => { await appRouter.createCaller(context("admin")).leadAdmin.retrySheet({ appendId: notificationId }); expect(mocks.deliverSheetAppend).toHaveBeenCalledWith(notificationId); });
  it("does not reappend a completed Sheets intent", async () => { mocks.retrySheetAppend.mockResolvedValue({ queued: false, reason: "already-appended" }); await appRouter.createCaller(context("admin")).leadAdmin.retrySheet({ appendId: notificationId }); expect(mocks.deliverSheetAppend).not.toHaveBeenCalled(); });
  it("never returns email or Google credentials in status output", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_private_test_key"); vi.stubEnv("LEAD_EMAIL_FROM", "leads@example.test"); vi.stubEnv("GOOGLE_SHEETS_CREDENTIALS_JSON", JSON.stringify({ type: "authorized_user", client_id: "unit", client_secret: "private-client-secret", refresh_token: "private-refresh-token" }));
    const data = await appRouter.createCaller(context("admin")).leadAdmin.status(); expect(JSON.stringify(data)).not.toMatch(/re_private_test_key|private-client-secret|private-refresh-token/); vi.unstubAllEnvs();
  });
});
