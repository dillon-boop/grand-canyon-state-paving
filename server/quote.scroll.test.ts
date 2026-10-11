import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const home = readFileSync(new URL("../client/src/pages/Home.tsx", import.meta.url), "utf8");
const chipseal = readFileSync(new URL("../client/src/pages/Chipseal.tsx", import.meta.url), "utf8");
const layout = readFileSync(new URL("../client/src/components/SiteLayout.tsx", import.meta.url), "utf8");

describe("Mobile quote anchor alignment", () => {
  it("aligns the top of the form to the mobile viewport without the inherited anchor gap", () => {
    expect(home).toContain('id="quote" className="scroll-mt-0 md:scroll-mt-28 lg:justify-self-end"');
    expect(home).not.toContain('id="quote" className="scroll-mt-28');
    expect(home).toMatch(/id="quote"[^>]*>\s*<QuoteForm\s*\/>/);
  });

  it("realigns quote hashes after the form mounts and fonts finish loading", () => {
    expect(home).toContain('window.location.hash !== "#quote"');
    expect(home).toContain('scrollIntoView({ block: "start", behavior: "instant" })');
    expect(home).toContain("document.fonts.ready.then(alignQuote)");
    expect(home).toContain('window.addEventListener("hashchange", alignQuote)');
    expect(home).toContain('window.removeEventListener("hashchange", alignQuote)');
  });

  it("keeps all quote actions pointed to the same form, including shared mobile navigation", () => {
    for (const source of [home, chipseal, layout]) {
      const quoteLinks = [...source.matchAll(/href="([^"]*#quote)"/g)].map((match) => match[1]);
      expect(quoteLinks.length).toBeGreaterThan(0);
      expect(quoteLinks.every((href) => href === "#quote" || href === "/#quote")).toBe(true);
    }
    expect(layout).toContain('href="/#quote" onClick={closeMenu}');
    expect(layout).toContain('href="/#quote" className="flex h-12 items-center justify-center');
  });
});
