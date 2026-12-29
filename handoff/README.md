# Grand Canyon State Paving — complete website export

This export includes the original website source and a separate static public-page build. Every active website media file is downloaded locally, together with fonts, their licenses, and the seven available supplied originals. See `asset-manifest.json` for source URLs, byte sizes, and SHA-256 checksums. No credentials or customer database are included.

The original application source remains at the repository root. It contains the durable quote/email/Sheets outbox implementation, private admin tools, schema migrations, and server code. Copying it does not recreate its database, authentication, provider credentials, or retry scheduler. These are **not** activated by this export.

## Included folders

- `assets/manus-storage/`: all 13 active media files, including responsive photo sizes, brand logo, chipseal poster, and the complete MP4.
- `assets/fonts/`: Inter and Barlow Condensed font files, CSS, and SIL Open Font License files. Fonts are embedded in the generated HTML.
- `assets/originals/`: the seven available user-supplied originals. The website's processed MP4 and the supplied original are both retained.
- `assets/legacy/`: the unused showcase avatar referenced in template source. It is not used in the public export.
- `static-site/`: homepage `index.html`, chipseal `chipseal/index.html`, and all required media under `assets/`. Serve at a domain root using any static web host. This is not a `file://` desktop preview; use an HTTP server.
- `ghl-pages/`: individual HTML upload templates, with inline CSS, JavaScript, and fonts. Their media hostname is deliberately `YOUR-ASSET-HOST.example` until you configure real uploaded URLs. Do not publish these placeholders.
- `src/`, `vite.config.ts`, and `scripts/`: the isolated export source and reproducible build tooling. The original public components and design are reused, not redesigned.

Private `/admin/leads` is intentionally excluded from the static public build. Use the original server application for admin functionality.

## Use with GHL WordPress hosting

HighLevel **WordPress → Custom HTML Pages** supports single HTML uploads, up to 5 MB each. It requires absolute URLs for image/media references; it does not accept this whole source repository, a multi-folder ZIP, or the Express backend as an HTML-page upload.

1. In the **correct business's** HighLevel sub-account, open **Sites → WordPress** and activate/manage the intended WordPress site.
2. Upload `assets/manus-storage/` to that WordPress site's media library, a dedicated SFTP asset directory, or a durable CDN. Keep MP4 content type `video/mp4` and byte-range support for seeking. Do not change the current public domain until the migration is verified.
3. Regenerate the page files using an absolute asset directory URL, or use a per-file mapping if the media library renames uploads:

   ```bash
   # From the repository root, after installing dependencies:
   pnpm exec vite build --config handoff/vite.config.ts
   python3 handoff/scripts/make-pages.py \
     --asset-base https://YOUR-WORDPRESS-DOMAIN/wp-content/uploads/gcsp-assets \
     --output handoff/ghl-pages
   ```

   That directory must contain the `manus-storage/` subdirectory. Alternatively create a JSON object mapping each basename to its exact uploaded HTTPS URL and pass `--asset-map your-media-map.json`. Example: `{ "chipseal-explainer_3dd1263c.mp4": "https://your-domain.example/wp-content/uploads/chipseal-explainer.mp4" }`. Supply all 13 entries if not using a matching directory layout.
4. Under the intended WordPress site's **Pages** tab, upload the generated `ghl-pages/index.html` as the homepage and `ghl-pages/chipseal/index.html` as `/chipseal`. Confirm the platform's homepage/root mapping rather than assuming a slug changes the root page. Keep both routes on the same domain because navigation uses `/` and `/#quote`.
5. Preview at mobile and desktop sizes. Confirm every image, the complete video including seeking, phone links, navigation, and quote-button alignment. Configure the page's SEO and domain settings in GHL as needed.
6. Only publish after the lead form is connected and verified, or explicitly choose a phone-only launch.

For GHL's standard Websites/Funnels builder, these are **not** native editable GHL sections. Use an appropriate custom-code integration or rebuild the pages natively. No native builder import or GitHub-to-GHL automatic deployment is assumed.

## Quote form: intentional setup requirement

The static export preserves the name, phone, and project-type fields, but its submit button is visibly disabled until a verified public HTTPS lead endpoint is supplied. It does **not** pretend to save leads in the browser or send them to an unrelated CRM account.

Option A: replace the exported form with an actual GHL form belonging to this exact business's sub-account. Configure its durable storage, admin notification to `dillon@ajaxdigital.com`, and the approved Google Sheet workflow there. Retain the three public fields, do not invent lead research, and preserve phone formatting. No form/account ID is guessed in this export.

Option B: host the original server-side application or a deliberately implemented public adapter elsewhere. Add a public HTTPS endpoint accepting the following JSON:

```json
{ "name": "submitted name", "phone": "exact submitted phone", "projectType": "residential-driveway", "submissionId": "UUID" }
```

`projectType` is one of `residential-driveway`, `commercial-lot`, or `private-road`. The endpoint must validate, rate-limit, allow the exact GHL origin via CORS when cross-origin, persist durably, and deduplicate retries by `submissionId`. It must return an HTTP-success JSON `{ "success": true, "stored": true }` **only after durable commit**; no result should depend on email/Sheets being immediately available. Ensure failed/provider-delayed processing remains visible and retryable.

Pass `--lead-endpoint https://YOUR-BACKEND.example/public/quote` when regenerating pages. This public endpoint contract is **not** the original `/api/trpc` contract: implement the adapter intentionally. Do not point it at the existing Manus URL and assume CORS or this adapter exists. Never put Resend keys, Google credentials, CRM credentials, private GHL webhook URLs, or tokens in HTML/JavaScript.

The original site's server integrations are preserved, but this static package does not establish email provider acceptance, inbox delivery, an actual Sheets append, or scheduler activation. Do not add test rows or backfill historical leads without separate authorization.

## Rebuild and preview

Use Node 22+ and the pinned pnpm version in the original `package.json`:

```bash
pnpm install --frozen-lockfile
pnpm exec vite build --config handoff/vite.config.ts
python3 handoff/scripts/make-pages.py
python3 -m http.server 8080 --directory handoff/static-site
```

Open `http://localhost:8080/` and `http://localhost:8080/chipseal/`. The local media copies eliminate any runtime dependence on Manus asset storage. CSS, JavaScript, icons, and fonts are inline in each page. A network connection is needed only if you configure an external lead endpoint.

To refresh downloadable media, install Python `requests` and run `python3 handoff/scripts/download-assets.py`. Supplied originals must be available in `/home/ubuntu/upload`, or use the already included originals instead. The manifest provides verification independently of network access.

## Official HighLevel references

- [WordPress Custom HTML Pages](https://help.gohighlevel.com/support/solutions/articles/155000006571-wordpress-custom-html-pages): individual page upload, 5 MB limit, and absolute asset URLs.
- [WordPress SFTP access](https://help.gohighlevel.com/en/support/solutions/articles/48001229821): uploading files to the intended WordPress environment.

This is a download/export only. The live site, domains, database, lead data, CRM accounts, sheet sharing, and provider credentials have not been migrated or changed.
