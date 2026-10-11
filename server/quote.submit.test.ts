import type { TrpcContext } from "./_core/context";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { createQuoteRequest } = vi.hoisted(() => ({
  createQuoteRequest: vi.fn(),
}));

vi.mock("./db", () => ({
  createQuoteRequest,
}));

import { appRouter } from "./routers";

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("quote.submit", () => {
  beforeEach(() => {
    createQuoteRequest.mockReset();
    createQuoteRequest.mockResolvedValue(undefined);
  });

  it("stores a streamlined three-field estimate request", async () => {
    const caller = appRouter.createCaller(createPublicContext());

    const result = await caller.quote.submit({
      name: "Jordan Smith",
      phone: "806-555-0123",
      projectType: "residential-driveway",
    });

    expect(result).toEqual({ success: true });
    expect(createQuoteRequest).toHaveBeenCalledWith({
      name: "Jordan Smith",
      phone: "806-555-0123",
      projectType: "residential-driveway",
      email: null,
      location: "",
      details: "",
    });
  });

  it.each([
    "residential-driveway",
    "commercial-lot",
    "private-road",
  ] as const)("accepts the supported project type %s", async (projectType) => {
    const caller = appRouter.createCaller(createPublicContext());

    await caller.quote.submit({
      name: "Taylor Lane",
      phone: "806-555-0198",
      projectType,
    });

    expect(createQuoteRequest).toHaveBeenCalledWith(expect.objectContaining({ projectType }));
  });

  it("rejects project types that are no longer offered in the estimate form", async () => {
    const caller = appRouter.createCaller(createPublicContext());

    await expect(
      caller.quote.submit({
        name: "Alex Reed",
        phone: "806-555-0147",
        projectType: "farm-access",
      } as Parameters<typeof caller.quote.submit>[0])
    ).rejects.toThrow();

    expect(createQuoteRequest).not.toHaveBeenCalled();
  });
});
