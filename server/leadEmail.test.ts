import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildEmailPayload, emailConfiguration, EmailError, notificationRecipients, sendLeadEmail } from "./leadEmail";
import type { QuoteRequest } from "../drizzle/schema";

const lead = { id: 17, name: "Synthetic <script> test", phone: "928-555-0100", projectType: "private-road" } as QuoteRequest;
const fetchMock = vi.fn();
beforeEach(() => { vi.stubEnv("RESEND_API_KEY", "re_mock_unit_test_only"); vi.stubEnv("LEAD_EMAIL_FROM", "Grand Canyon State Paving <leads@example.test>"); vi.stubGlobal("fetch", fetchMock); fetchMock.mockReset(); });
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("explicit lead email", () => {
  it("always includes Dillon once and retains deduplicated configured business recipients", () => {
    expect(notificationRecipients("client@example.test; DILLON@AJAXDIGITAL.COM,client@example.test")).toEqual(["dillon@ajaxdigital.com", "client@example.test"]);
  });
  it("rejects invalid recipient configuration instead of routing to guessed destinations", () => { expect(() => notificationRecipients("not-an-email")).toThrow(); });
  it("requires protected credentials and a valid sender with no default sender assumption", () => {
    vi.stubEnv("RESEND_API_KEY", ""); expect(() => emailConfiguration()).toThrow("not configured");
    vi.stubEnv("RESEND_API_KEY", "re_test"); vi.stubEnv("LEAD_EMAIL_FROM", "bad\r\nBcc: victim@example.test"); expect(() => emailConfiguration()).toThrow("invalid");
  });
  it("creates plain text with the correct business, original fields, and a stored lead reference", () => {
    const payload = buildEmailPayload(lead, "dillon@ajaxdigital.com", "leads@example.test");
    expect(payload.to).toEqual(["dillon@ajaxdigital.com"]); expect(payload.text).toContain(lead.name); expect(payload.text).toContain("Project type: Road");
    expect(payload.text).toContain("gcstatepaving.com"); expect(payload).not.toHaveProperty("html");
  });
  it("sends exactly the persisted payload with a stable provider key and records acceptance only", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ id: "provider-id" }), { status: 200 }));
    const payload = JSON.stringify(buildEmailPayload(lead, "dillon@ajaxdigital.com", "leads@example.test"));
    await expect(sendLeadEmail("fixed-notification-id", payload)).resolves.toBe("provider-id");
    expect(fetchMock).toHaveBeenCalledWith("https://api.resend.com/emails", expect.objectContaining({ body: payload, headers: expect.objectContaining({ "Idempotency-Key": "gcstatepaving/quote/fixed-notification-id" }), signal: expect.any(AbortSignal) }));
  });
  it.each([429, 500, 503])("allows safe retry after transient HTTP %s", async status => {
    fetchMock.mockResolvedValue(new Response("{}", { status })); await expect(sendLeadEmail("id", "{}")).rejects.toMatchObject({ retryable: true });
  });
  it("treats missing acceptance identifiers and network timeouts as uncertain", async () => {
    fetchMock.mockRejectedValue(new Error("secret provider detail")); await expect(sendLeadEmail("id", "{}")).rejects.toMatchObject({ uncertain: true });
    fetchMock.mockResolvedValue(new Response("{}", { status: 200 })); await expect(sendLeadEmail("id", "{}")).rejects.toMatchObject({ uncertain: true });
  });
  it("blocks payload conflicts and redacts provider error details", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ name: "invalid_idempotent_request", message: "secret" }), { status: 409 }));
    await expect(sendLeadEmail("id", "{}")).rejects.toMatchObject({ retryable: false, uncertain: true });
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: "sensitive provider detail" }), { status: 401 }));
    await expect(sendLeadEmail("id", "{}")).rejects.toThrow("HTTP 401");
  });
  it("retries an in-progress provider request with the same identity", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ name: "concurrent_idempotent_requests" }), { status: 409 }));
    await expect(sendLeadEmail("id", "{}")).rejects.toMatchObject({ retryable: true });
  });
});
