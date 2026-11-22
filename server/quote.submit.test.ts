import type { TrpcContext } from "./_core/context";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TRPCError } from "@trpc/server";

const { createQuoteRequest, dispatchNotifications, dispatchSheetAppends } = vi.hoisted(() => ({ createQuoteRequest: vi.fn(), dispatchNotifications: vi.fn(), dispatchSheetAppends: vi.fn() }));
vi.mock("./db", () => ({ createQuoteRequest }));
vi.mock("./leadNotifications", () => ({ dispatchNotifications, deliverNotification: vi.fn() }));
vi.mock("./leadSheetDispatcher", () => ({ dispatchSheetAppends, deliverSheetAppend: vi.fn() }));
import { appRouter } from "./routers";
const ctx = { user: null, req: { protocol: "https", headers: {} }, res: {} } as TrpcContext;
const valid = { name: "Synthetic Quote Test", phone: "928-555-0100", projectType: "residential-driveway" as const };

describe("quote.submit", () => {
  beforeEach(() => { vi.clearAllMocks(); createQuoteRequest.mockResolvedValue({ id: 17 }); dispatchNotifications.mockResolvedValue({ processed: 1, accepted: 1 }); });
  it("stores the existing three fields before dispatching explicit email", async () => {
    const result = await appRouter.createCaller(ctx).quote.submit(valid);
    expect(result).toEqual({ success: true });
    expect(createQuoteRequest).toHaveBeenCalledWith({ ...valid, email: null, location: "", details: "" });
    expect(dispatchNotifications).toHaveBeenCalledWith(17, 1);
    expect(createQuoteRequest.mock.invocationCallOrder[0]).toBeLessThan(dispatchNotifications.mock.invocationCallOrder[0]);
  });
  it.each(["residential-driveway", "commercial-lot", "private-road"] as const)("accepts %s", async projectType => {
    await appRouter.createCaller(ctx).quote.submit({ ...valid, projectType });
    expect(createQuoteRequest).toHaveBeenCalledWith(expect.objectContaining({ projectType }));
  });
  it("rejects unsupported project types", async () => {
    await expect(appRouter.createCaller(ctx).quote.submit({ ...valid, projectType: "farm-access" } as never)).rejects.toThrow();
    expect(createQuoteRequest).not.toHaveBeenCalled();
  });
  it("validates and retains a hidden retry identity while trimming fields", async () => {
    const submissionId = "4db8682d-5bdc-4e6e-9fa0-505b85f8a0b4";
    await appRouter.createCaller(ctx).quote.submit({ ...valid, name: "  Synthetic Quote Test  ", submissionId });
    expect(createQuoteRequest).toHaveBeenCalledWith(expect.objectContaining({ name: valid.name, submissionId }));
  });
  it("does not report success or send email if persistence fails, and hides internal errors", async () => {
    createQuoteRequest.mockRejectedValue(new Error("private SQL credential data"));
    await expect(appRouter.createCaller(ctx).quote.submit(valid)).rejects.toThrow("couldn’t save");
    expect(dispatchNotifications).not.toHaveBeenCalled();
  });
  it("preserves a committed lead and success when email dispatch fails", async () => {
    dispatchNotifications.mockRejectedValue(new Error("provider or outbox temporarily unavailable"));
    await expect(appRouter.createCaller(ctx).quote.submit(valid)).resolves.toEqual({ success: true });
    expect(createQuoteRequest).toHaveBeenCalledTimes(1);
    expect(dispatchSheetAppends).toHaveBeenCalledWith(17, 1);
  });
  it("preserves committed storage and email when Sheets dispatch fails", async () => {
    dispatchSheetAppends.mockRejectedValueOnce(new Error("Sheets temporarily unavailable"));
    await expect(appRouter.createCaller(ctx).quote.submit(valid)).resolves.toEqual({ success: true });
    expect(dispatchNotifications).toHaveBeenCalledWith(17, 1);
  });
  it("preserves a same-key/different-payload conflict rather than silently overwriting", async () => {
    createQuoteRequest.mockRejectedValue(new TRPCError({ code: "CONFLICT", message: "Different submission" }));
    await expect(appRouter.createCaller(ctx).quote.submit(valid)).rejects.toMatchObject({ code: "CONFLICT" });
    expect(dispatchNotifications).not.toHaveBeenCalled();
  });
  it.each([{ name: "A" }, { phone: "123" }, { submissionId: "bad" }])("rejects invalid boundaries %j", async patch => {
    await expect(appRouter.createCaller(ctx).quote.submit({ ...valid, ...patch })).rejects.toThrow();
    expect(createQuoteRequest).not.toHaveBeenCalled();
  });
});
