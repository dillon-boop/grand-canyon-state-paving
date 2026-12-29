# Grand Canyon State Paving

Complete source for the existing Grand Canyon State Paving website, plus a downloadable asset collection and a separate static/GHL WordPress HTML-page export.

**Start with [handoff/README.md](handoff/README.md)** for the export contents, official GHL hosting instructions, and the required quote-form connection. The active site's original React/Express source is unchanged by the export tooling.

## Quick use

- `handoff/static-site/`: complete local static homepage and `/chipseal` page, with media files. Serve this folder at a domain root.
- `handoff/ghl-pages/`: individual GHL WordPress HTML templates. Replace the deliberately marked asset hostname by regenerating with your uploaded media's absolute URLs before publishing.
- `handoff/assets/`: all downloaded website media, fonts/licenses, available supplied originals, and a checksum manifest at `handoff/asset-manifest.json`.
- `client/`, `server/`, `shared/`, `drizzle/`: original application source, durable lead handling, and schema migrations. Server features need their own database, authentication, provider credentials, and scheduler; GHL's HTML uploader does not run this code.

```bash
pnpm install --frozen-lockfile
pnpm exec vite build --config handoff/vite.config.ts
python3 handoff/scripts/make-pages.py
python3 -m http.server 8080 --directory handoff/static-site
```

The exported form keeps the original three fields but is visibly disabled until a verified public HTTPS durable-storage endpoint is configured, or it is replaced with this business's actual GHL form. No leads, credentials, private configuration, or database dumps are included in the downloadable package. No automatic GitHub-to-GHL deployment is configured, and the live website is not migrated by this export.
