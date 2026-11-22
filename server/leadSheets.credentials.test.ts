import { describe, expect, it } from "vitest";
import { sheetsAccessToken, verifySheetTarget } from "./leadSheets";

// Explicit opt-in after secure setup only. Refreshes authorization and reads
// tab metadata and A1:G1 headers. Never creates test rows, markers, or sharing.
describe.skipIf(process.env.LIVE_SHEETS_ACCESS_VALIDATION !== "1")("protected Sheets runtime access validation", () => {
  it("validates renewable authentication and the approved target read-only", async () => {
    const token = await sheetsAccessToken(); expect(Boolean(token)).toBe(true); await verifySheetTarget(token);
    // Read access does not establish that a future append was accepted.
  }, 20_000);
});
