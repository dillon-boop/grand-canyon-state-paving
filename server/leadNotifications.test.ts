import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ claimNotification: vi.fn(), dueNotifications: vi.fn(), finishNotification: vi.fn(), notificationLead: vi.fn(), prepareNotification: vi.fn(), sendLeadEmail: vi.fn(), emailConfiguration: vi.fn(), buildEmailPayload: vi.fn() }));
vi.mock("./leadStore", () => mocks);
vi.mock("./leadEmail", async importOriginal => ({ ...await importOriginal<typeof import("./leadEmail")>(), sendLeadEmail: mocks.sendLeadEmail, emailConfiguration: mocks.emailConfiguration, buildEmailPayload: mocks.buildEmailPayload }));
import { deliverNotification, dispatchNotifications, retryDelay } from "./leadNotifications";
import { EmailError, SAFE_RETRY_WINDOW_MS } from "./leadEmail";
const job = { id: "job", quoteRequestId: 17, leaseToken: "lease", attempts: 0, firstAttemptAt: null, payload: null };

beforeEach(() => {
  vi.resetAllMocks(); mocks.claimNotification.mockResolvedValue({ ...job }); mocks.prepareNotification.mockResolvedValue(true);
  mocks.finishNotification.mockResolvedValue(undefined); mocks.notificationLead.mockResolvedValue({ id: 17 });
  mocks.emailConfiguration.mockReturnValue({ from: "leads@example.test" }); mocks.buildEmailPayload.mockReturnValue({ text: "synthetic" });
  mocks.sendLeadEmail.mockResolvedValue("provider-id"); mocks.dueNotifications.mockResolvedValue([{ id: "job" }]);
});

describe("durable quote notification dispatcher", () => {
  it("skips unclaimed work, preventing simultaneous workers and accepted resends", async () => {
    mocks.claimNotification.mockResolvedValue(null); expect(await deliverNotification("job")).toBe("skipped"); expect(mocks.sendLeadEmail).not.toHaveBeenCalled();
  });
  it("freezes the provider payload before sending and records acceptance after the response", async () => {
    expect(await deliverNotification("job")).toBe("accepted");
    expect(mocks.prepareNotification.mock.invocationCallOrder[0]).toBeLessThan(mocks.sendLeadEmail.mock.invocationCallOrder[0]);
    expect(mocks.finishNotification).toHaveBeenCalledWith("job", "lease", expect.objectContaining({ status: "accepted", providerMessageId: "provider-id" }));
  });
  it("does not send if a lease was lost before preparation", async () => { mocks.prepareNotification.mockResolvedValue(false); expect(await deliverNotification("job")).toBe("skipped"); expect(mocks.sendLeadEmail).not.toHaveBeenCalled(); });
  it("reuses persisted content and first-attempt time after a restart or uncertain response", async () => {
    mocks.claimNotification.mockResolvedValue({ ...job, payload: "unchanged-body", firstAttemptAt: Date.now() - 1000 });
    await deliverNotification("job"); expect(mocks.sendLeadEmail).toHaveBeenCalledWith("job", "unchanged-body"); expect(mocks.notificationLead).not.toHaveBeenCalled();
  });
  it("queues retry after transient email failure without modifying the stored lead", async () => {
    mocks.sendLeadEmail.mockRejectedValue(new EmailError("temporary", true, true)); expect(await deliverNotification("job")).toBe("pending");
    expect(mocks.finishNotification).toHaveBeenCalledWith("job", "lease", expect.objectContaining({ status: "pending", availableAt: expect.any(Number), lastError: "temporary" }));
  });
  it("makes missing email configuration visible without claiming a provider attempt", async () => {
    mocks.emailConfiguration.mockImplementation(() => { throw new EmailError("not configured", false); });
    expect(await deliverNotification("job")).toBe("failed"); expect(mocks.sendLeadEmail).not.toHaveBeenCalled(); expect(mocks.prepareNotification).not.toHaveBeenCalled();
  });
  it("stops automatic retries at the attempt limit and retains the error", async () => {
    mocks.claimNotification.mockResolvedValue({ ...job, attempts: 7 }); mocks.sendLeadEmail.mockRejectedValue(new EmailError("temporary", true));
    expect(await deliverNotification("job")).toBe("failed");
  });
  it("never resends past the provider deduplication window", async () => {
    mocks.claimNotification.mockResolvedValue({ ...job, firstAttemptAt: Date.now() - SAFE_RETRY_WINDOW_MS });
    expect(await deliverNotification("job")).toBe("needs-review"); expect(mocks.sendLeadEmail).not.toHaveBeenCalled();
  });
  it("retains an expiring lease when persistence fails after provider acceptance", async () => {
    mocks.finishNotification.mockRejectedValue(new Error("DB outage")); await expect(deliverNotification("job")).rejects.toThrow("DB outage");
    expect(mocks.finishNotification).toHaveBeenCalledTimes(1);
  });
  it("makes incompatible provider payloads review-only", async () => {
    mocks.sendLeadEmail.mockRejectedValue(new EmailError("payload conflict", false, true)); expect(await deliverNotification("job")).toBe("needs-review");
  });
  it("bounds queue reads and retries with exponential backoff", async () => {
    expect(await dispatchNotifications(17, 1)).toEqual({ processed: 1, accepted: 1 }); expect(mocks.dueNotifications).toHaveBeenCalledWith(17, 1);
    expect(retryDelay(1)).toBe(60_000); expect(retryDelay(2)).toBe(120_000); expect(retryDelay(20)).toBe(3_600_000);
  });
});
