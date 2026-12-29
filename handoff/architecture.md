# Export architecture

The original application remains React 19 + Vite + Tailwind 4, with Express/tRPC and Drizzle/MySQL for durable leads and email/Sheets outboxes. The export tooling is additive under `handoff/`; original application files are not edited.

`assets/` contains checksum-inventoried copies of all referenced public media, fonts with OFL licenses, available supplied originals, and the unused showcase avatar. The download script uses only public URLs and local uploaded originals, not storage credentials.

The static Vite build reuses the original Home, Chipseal, SiteLayout, styling, and most of QuoteForm. A build-only alias selects a portable QuoteForm clone with a public endpoint adapter; this excludes private admin routes, Manus authentication, debug collector, analytics placeholders, and all server integrations from the compiled static pages. The original quote form is untouched.

The portable adapter sends the same three values plus submissionId as plain JSON to an explicitly configured public HTTPS endpoint. Only an HTTP-success JSON result with both `success: true` and `stored: true` displays success. The receiver must validate, deduplicate, durably persist, restrict CORS, and implement the authorized business's notification/Sheets integrations. Without configuration the submit button is disabled and a clear call-by-phone message is shown. Browser code never holds service API keys or private webhook credentials.

The page generator inlines compiled CSS, JavaScript, and fonts into separate homepage and /chipseal HTML files; videos/images stay external because a single video exceeds HighLevel's 5 MB page limit. Local static output uses /assets paths. GHL-ready output uses the configured HTTPS media base or explicit media URL map. These exports are downloadable artifacts, not evidence of GHL deployment or of provider acceptance.

Existing design is reused unchanged: charcoal/white/yellow road-grain surfaces, Barlow Condensed display type, Inter body type, existing imagery, responsive navigation, native inline video controls, and mobile quote alignment.
