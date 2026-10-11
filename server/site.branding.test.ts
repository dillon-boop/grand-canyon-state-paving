import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const home = readFileSync(new URL("../client/src/pages/Home.tsx", import.meta.url), "utf8");
const quoteForm = readFileSync(new URL("../client/src/components/QuoteForm.tsx", import.meta.url), "utf8");
const layout = readFileSync(new URL("../client/src/components/SiteLayout.tsx", import.meta.url), "utf8");
const chipseal = readFileSync(new URL("../client/src/pages/Chipseal.tsx", import.meta.url), "utf8");
const document = readFileSync(new URL("../client/index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");

describe("Grand Canyon State Paving public identity", () => {
  it("uses the requested business, statewide service area, and contact details", () => {
    expect(home).toContain("Grand Canyon State Paving");
    expect(home).toContain("Serving all of Arizona");
    expect(home).toContain("Statewide Arizona service");
    expect(home).toContain("Arizona ready.");
    expect(layout).toContain("tel:+19286600330");
    expect(layout).toContain("(928) 660-0330");
    expect(document).toContain("Grand Canyon State Paving | Chip Seal Paving Across Arizona");
    expect(document).toContain("Serving all of Arizona. Call (928) 660-0330");
  });

  it("uses the adapted logo and supplied photos without illustrative-image subtitles", () => {
    expect(layout).toContain("/manus-storage/grand-canyon-state-paving-logo-web_");
    expect(layout.match(/src=\{BRAND_LOGO\}/g)).toHaveLength(2);
    expect(layout.match(/alt="Grand Canyon State Paving"/g)).toHaveLength(2);
    expect(home).toContain("<SiteHeader />");
    expect(home).toContain("<SiteFooter />");
    for (const asset of ["arizona-driveway-a_", "arizona-driveway-b_", "arizona-driveway-c_", "arizona-site-visit_", "chipseal-surface-comparison_"]) {
      expect(home).toContain(`/manus-storage/${asset}`);
    }
    expect(home).not.toMatch(/driveway-open-sky-web|driveway-golden-hour-web|driveway-oak-trees-web/);
    expect(home).toContain("srcSet=");
    expect(home).toContain('alt="Comparison graphic');
    expect(home).not.toMatch(/illustrative|not photographs of completed/i);
    for (const title of ["Desert driveway", "Stone-textured finish", "Arizona approach"]) {
      expect(home).toContain(title);
    }
  });

  it("uses the new phone number in quote success, error, and default contact states", () => {
    expect(quoteForm).toContain("Grand Canyon State Paving has your request");
    expect(quoteForm.match(/href="tel:\+19286600330"/g)).toHaveLength(3);
    expect(quoteForm.match(/\(928\) 660-0330/g)).toHaveLength(3);
    expect(quoteForm).toContain('placeholder="(928) 555-0123"');
  });

  it("does not expose former company, owner, geography, or phone details", () => {
    for (const publicSource of [home, quoteForm, layout, chipseal, document]) {
      expect(publicSource).not.toMatch(/Global Paving|Texas|Cliff|Cooper|Amarillo|Austin|806.?581.?1574|18065811574|Heritage Asphalt|Jackson|Tennessee|731.?571.?3334|family owned|free quote|facebook\.com/i);
    }
  });

  it("preserves the three-field quote flow and responsive menu breakpoint", () => {
    expect(quoteForm).toContain('name="name"');
    expect(quoteForm).toContain('name="phone"');
    expect(quoteForm).toContain('name="projectType"');
    expect(quoteForm).not.toMatch(/name="(?:email|location|details)"/);
    expect(layout).toContain("xl:flex");
    expect(layout).toContain("xl:hidden");
  });
});

describe("Chip seal explainer page", () => {
  it("registers the exact route and links it from shared navigation and homepage content", () => {
    expect(app).toContain('<Route path={"/chipseal"} component={Chipseal} />');
    expect(layout).toContain('["Chip Seal", "/chipseal"]');
    expect(home).toContain('href="/chipseal"');
    expect(chipseal).toContain("<SiteHeader />");
    expect(chipseal).toContain("<SiteFooter />");
  });

  it("uses the supplied hosted MP4 with native controls, a poster, inline playback and no autoplay", () => {
    expect(chipseal).toContain("/manus-storage/chipseal-explainer_3dd1263c.mp4");
    expect(chipseal).toContain("/manus-storage/chipseal-poster-final_32c2f411.webp");
    expect(chipseal).toContain('controls playsInline preload="metadata"');
    expect(chipseal).toContain('type="video/mp4"');
    expect(chipseal).toContain("aspect-[4/5]");
    expect(chipseal).not.toMatch(/autoPlay|autoplay|muted=/);
    expect(chipseal).toContain('aria-label="Play chip seal explainer"');
  });

  it("provides a route-specific title, home/quote escape paths, and error fallback", () => {
    expect(chipseal).toContain("Chip Seal Explained | Grand Canyon State Paving");
    expect(layout).toContain('href="/"');
    expect(chipseal).toContain('href="/#quote"');
    expect(chipseal).toContain('role="alert"');
    expect(chipseal).toContain("Open the video directly");
  });

  it("keeps the hero video-led with a small headline and no promotional text column", () => {
    const hero = chipseal.split('<section className="road-grain')[1].split("</section>")[0];
    expect(hero).toContain('id="chipseal-heading"');
    expect(hero).toContain("sm:text-4xl");
    expect(hero).toContain("max-w-[420px]");
    expect(hero).toContain("<video");
    expect(hero).not.toMatch(/<h2|<ul|<ol|section-kicker|lg:grid-cols/);
    expect(hero).toContain('className="sr-only"');
  });
});
