import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const home = readFileSync(new URL("../client/src/pages/Home.tsx", import.meta.url), "utf8");
const quoteForm = readFileSync(new URL("../client/src/components/QuoteForm.tsx", import.meta.url), "utf8");
const document = readFileSync(new URL("../client/index.html", import.meta.url), "utf8");

describe("Global Paving Texas public identity", () => {
  it("uses the requested business, owner, service range, and contact details", () => {
    expect(home).toContain("Global Paving Texas");
    expect(home).toContain("Cliff Cooper · Owner");
    expect(home).toContain("Amarillo to Austin");
    expect(home).toContain('tel:+18065811574');
    expect(home).toContain('(806) 581-1574');
    expect(quoteForm).toContain('tel:+18065811574');
    expect(document).toContain("Global Paving Texas | Chip Seal Paving from Amarillo to Austin");
  });

  it("uses the supplied logo and labels the surface images as illustrative", () => {
    expect(home).toContain("/manus-storage/global-paving-texas-logo-web_");
    expect(home).toContain("/manus-storage/driveway-open-sky-web_");
    expect(home).toContain("/manus-storage/driveway-golden-hour-web_");
    expect(home).toContain("/manus-storage/driveway-oak-trees-web_");
    expect(home).toContain("not photographs of completed Global Paving Texas projects");
  });

  it("does not expose the previous contractor identity or an unverified free-quote claim", () => {
    for (const publicSource of [home, quoteForm, document]) {
      expect(publicSource).not.toMatch(/Heritage Asphalt|Jackson|Tennessee|731.?571.?3334|family owned|free quote|facebook\.com/i);
    }
  });
});
