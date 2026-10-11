import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const home = readFileSync(new URL("../client/src/pages/Home.tsx", import.meta.url), "utf8");
const quoteForm = readFileSync(new URL("../client/src/components/QuoteForm.tsx", import.meta.url), "utf8");
const document = readFileSync(new URL("../client/index.html", import.meta.url), "utf8");

describe("Grand Canyon State Paving public identity", () => {
  it("uses the requested business, statewide service area, and contact details", () => {
    expect(home).toContain("Grand Canyon State Paving");
    expect(home).toContain("Serving all of Arizona");
    expect(home).toContain("Statewide Arizona service");
    expect(home).toContain("Arizona ready.");
    expect(home).toContain("tel:+19286600330");
    expect(home).toContain("(928) 660-0330");
    expect(document).toContain("Grand Canyon State Paving | Chip Seal Paving Across Arizona");
    expect(document).toContain("Serving all of Arizona. Call (928) 660-0330");
  });

  it("uses the adapted logo in the header and footer and keeps the illustrative photo labels", () => {
    expect(home).toContain("/manus-storage/grand-canyon-state-paving-logo-web_");
    expect(home.match(/src=\{BRAND_LOGO\}/g)).toHaveLength(2);
    expect(home.match(/alt="Grand Canyon State Paving"/g)).toHaveLength(2);
    expect(home).toContain("/manus-storage/driveway-open-sky-web_");
    expect(home).toContain("/manus-storage/driveway-golden-hour-web_");
    expect(home).toContain("/manus-storage/driveway-oak-trees-web_");
    expect(home).toContain("not photographs of completed Grand Canyon State Paving projects");
  });

  it("uses the new phone number in the quote success, error, and default contact states", () => {
    expect(quoteForm).toContain("Grand Canyon State Paving has your request");
    expect(quoteForm.match(/href="tel:\+19286600330"/g)).toHaveLength(3);
    expect(quoteForm.match(/\(928\) 660-0330/g)).toHaveLength(3);
    expect(quoteForm).toContain('placeholder="(928) 555-0123"');
  });

  it("does not expose former company, owner, geography, or phone details", () => {
    for (const publicSource of [home, quoteForm, document]) {
      expect(publicSource).not.toMatch(/Global Paving|Texas|Cliff|Cooper|Amarillo|Austin|806.?581.?1574|18065811574|Heritage Asphalt|Jackson|Tennessee|731.?571.?3334|family owned|free quote|facebook\.com/i);
    }
  });

  it("preserves the three-field quote flow and the responsive menu breakpoint", () => {
    expect(quoteForm).toContain('name="name"');
    expect(quoteForm).toContain('name="phone"');
    expect(quoteForm).toContain('name="projectType"');
    expect(quoteForm).not.toMatch(/name="(?:email|location|details)"/);
    expect(home).toContain("xl:flex");
    expect(home).toContain("xl:hidden");
  });
});
