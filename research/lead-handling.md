# Grand Canyon State Paving lead handling

Scope: this website only. The public quote fields, design, mobile alignment, Arizona branding, and chipseal video remain unchanged. CRM credentials and other businesses are not used.

## Inspection

On November 22, 2026, both public domains returned the Grand Canyon State Paving title and the same production JavaScript asset (`index-hyrxnZtl.js`). The source checkpoint was `fa07a9c5`. The existing quote helper awaits its MySQL insert and throws when the database is unavailable. No email provider or quote-notification call was configured. The native owner-alert helper has no explicit email-recipient parameter, so it cannot establish delivery to dillon@ajaxdigital.com.

A read-only database count found one existing quote row. Its content was not read. Additive migrations must preserve it; existing leads will not be re-notified or backfilled.

## Implementation decisions

Store a quote and one notification per deduplicated configured recipient in one database transaction. Always retain dillon@ajaxdigital.com. No earlier client recipients were found; optional additional recipients are supported by LEAD_NOTIFICATION_RECIPIENTS. Hidden request UUIDs protect same-payload retries without adding visible form fields. Database failure cannot produce a success state.

Use Resend with a protected RESEND_API_KEY and verified LEAD_EMAIL_FROM. Persist the exact outbound payload before the first provider request, use a database lease and a fixed provider idempotency key, and never re-send an accepted notification. The provider keeps keys for 24 hours; after a conservative 23-hour first-attempt window, unresolved notifications require manual investigation instead of risking duplicates. Provider acceptance is not inbox delivery.

Retry work belongs to this application, using the platform HTTP Heartbeat, never an in-process interval. The callback and checkpoint must be deployed before creating the Heartbeat. Without deployment permission, the callback may be saved but the scheduler must remain unconfigured. A protected admin page supports inspection and manual safe retries.

## Official provider contracts

[Send Email](https://resend.com/docs/api-reference/emails/send-email) specifies POST https://api.resend.com/emails, Bearer authentication, from/to/subject/text, an Idempotency-Key header, and a response id.

[Idempotency Keys](https://resend.com/docs/dashboard/emails/idempotency-keys) documents the 24-hour key lifetime, same-payload requirement, and 409 errors for payload conflicts and concurrent sends.

[Verified Domains](https://resend.com/docs/dashboard/domains/introduction) requires a verified owned domain for the sender.

Validation and deployment outcome will be recorded after implementation. No credentials are stored in source files.

## Validation outcome

The generated additive migration was reviewed, applied to the managed database, and recorded with its SHA-256 in the Drizzle migration journal. No old columns, enums, business statuses, or leads were removed. No historical notification backfill was performed.

The real-database integration retained one clearly labeled `[SYSTEM TEST]` lead with a reserved fictional phone number. Three concurrent identical-key submissions resolve to one quote and one notification row. A conflicting payload is rejected. An injected outbox-write failure rolls back its earlier quote insertion in a real database transaction. Missing email configuration leaves the committed synthetic lead intact and its notification in a visible failed state with zero provider attempts. A separate connection verified persistence. The initial existing lead count remains one; its contents were never opened. Synthetic test metadata is in `lead-storage-validation.json`. No destructive cleanup was performed.

The first concurrent test exposed a repeatable-read snapshot race; current locking reads now resolve the latest committed quote and notification state. The corrected real-database integration passes.

All 65 ordinary Vitest tests pass. Two live integration tests are opt-in and skipped by the ordinary suite; the storage integration was explicitly run and passed. TypeScript, the production build, and diff checks pass. The email credential integration has not yet been run because no email credential/sender has been supplied. Ordinary tests use mocked providers and never send email.

Safe browser tests at 375px and 1440px verify that failure preserves form values, retry reuses the UUID, successful reset clears the form, a new request rotates the UUID, and there are still exactly three visible fields. The admin status/retry screen was tested with fully intercepted synthetic responses, without opening customer records. All 36 mobile quote-link cases pass again at 320/375/430px. The homepage images and chipseal video source were not changed.

## Activation status

At validation time, no RESEND_API_KEY or LEAD_EMAIL_FROM was configured. No provider request was accepted, no email was sent, and actual inbox delivery was not confirmed. The explicit email destination in code is dillon@ajaxdigital.com. No prior client recipient was found; additional authorized client recipients can be retained in LEAD_NOTIFICATION_RECIPIENTS.

The new source has not been published by this task. The existing live website was verified separately; its production JavaScript still reflects the preceding version until a new checkpoint is published. The schema update is already applied and backward compatible with that preceding version.

No platform Heartbeat exists for this project. Its authenticated callback is implemented, but automatic background retries are not active. After the new callback is published, create a project-owned HTTP Heartbeat for `/api/scheduled/lead-notifications` at `0 * * * * *` UTC, then persist the returned task UID in `leadNotificationWorker` row ID 1. Do not create it before publication. The immediate email attempt runs automatically after a new quote commits; later transient failures are queued for the deployed worker, while permanent/configuration failures remain visible for safe admin retry.

Protected credential input, a verified sender, provider-acceptance testing, publication, and post-publication Heartbeat activation remain required. Provider acceptance must not be described as confirmed inbox delivery.

## Additional authorized Sheets destination

Dillon’s November 22, 2026 instruction authorizes new leads from this website to the fixed spreadsheet `1GM26ZSJNKM3m9R2m4yAazrl9np-hrq47YZmfiZJfbLU`, Sheet1/gid 0, existing A:G columns Date, Account, Name, Phone, Email, Service, Notes. Current sheet editors are authorized to see these new leads. Headers, sharing, existing rows, and other websites must not be changed. No historic backfill or Sheets test rows are authorized.

The preceding checkpoint’s public JavaScript (`index-wdXLUm_A.js`) is now verified live. Neither email credential was supplied. The interrupted/pending email credential form remains unconfirmed and is not replaced by this addition. The task-session gws read-only metadata/header calls returned 401; they do not establish any website runtime identity.

The new design stores a frozen seven-string row, unique outbox UUID, and stable positive metadata ID in the quote transaction. A nullable new-submission timestamp prevents old leads from gaining Sheets intents on retry. Date is the original UTC submission timestamp, Account is Grand Canyon State Paving, and other values come only from submitted fields. Missing email/notes remain blank; phone formatting is not parsed or reformatted.

Runtime authentication accepts protected renewable OAuth authorized-user JSON for an existing editor, or a service-account JSON only if that identity already has edit access. No task-session Google token is copied into the website. No sharing change is performed. The required project secret is GOOGLE_SHEETS_CREDENTIALS_JSON; its secure input must be requested without replacing the pending email card.

Sheets spreadsheets.batchUpdate atomically combines appendCells and createDeveloperMetadata. Exactly seven `userEnteredValue.stringValue` cells are written with the `userEnteredValue` field mask, equivalent to RAW literal-string handling and safe against formula injection. Before writes, the authenticated runtime checks Sheet1/gid 0 and reads only A1:G1 headers. Retries reconcile only this outbox’s exact metadata ID/key/UUID/tab/visibility. A collision is review-only. Neither row-data searches across businesses nor guessing another identity is used.

Duplicate markers must remain in place; later manual marker deletion can defeat duplicate detection. Markers confirm original append execution, not continued existence or unchanged content after an editor changes a row. Metadata capacity limits may eventually block appends; failures remain visible rather than deleting markers. appendCells appends after the tab’s last data row, even if data exists outside A:G.

Official contracts: [atomic batch updates](https://developers.google.com/workspace/sheets/api/guides/batchupdate), [unique metadata IDs and retrieval](https://developers.google.com/workspace/sheets/api/guides/metadata), [appendCells request shape](https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets/request), [renewable OAuth](https://developers.google.com/identity/protocols/oauth2/web-server), and [service-account signing](https://developers.google.com/identity/protocols/oauth2/service-account).

## Sheets validation and remaining blockers

The additive quoteSheetAppends migration and nullable submittedAtMs column were reviewed, applied, and recorded in the Drizzle journal. No historic rows were backfilled. A read-only count confirms zero Sheets append intents at the time of validation. No Sheets rows, headers, sharing, or existing data were written by this task, and no further lead test records were added for this extension.

All 99 ordinary mock/regression tests pass. The live database, email-send credential, and read-only Google credential tests remain explicitly gated and skipped by the ordinary suite. The earlier real-database validation predates the Sheets extension; the new quote/email/Sheets atomic flow is validated with mocks only, respecting the additional no-test-row instruction. Tests cover literal formula-looking strings, exact phone text/blanks, frozen date/account/service mapping, new-only intent creation, atomic-intent failure, prior marker recovery, concurrent identical retries, collisions, header/tab mismatch, denied access, provider failure, lease guards, admin authorization, and secret redaction.

Safe browser checks at 375px and 1440px again verify three public fields, form error/success/reset, UUID reuse and rotation, and the new Sheets failure/retry UI with completely intercepted synthetic responses. The mock retry changes only the mocked UI state to Append confirmed; it is not a real Sheets append. TypeScript and the production build pass. Existing Arizona branding, imagery, video, mobile quote alignment, and email work are preserved.

The live public JavaScript remains `index-wdXLUm_A.js`, confirming the preceding storage/admin checkpoint is deployed; the Sheets extension is not yet published. No Resend key, verified email sender, or GOOGLE_SHEETS_CREDENTIALS_JSON is configured. No email-provider acceptance, inbox delivery, or successful Sheets append is claimed. No platform Heartbeat exists.

The interrupted/pending email credential form was not replaced or treated as confirmed. Finish or dismiss that form before opening a separate protected Google runtime-credential setup. Use renewable OAuth credentials for an existing editor, or a service account that already has edit access; do not change sharing. After secure setup, validate Google access read-only without test rows. Publish the new checkpoint before activating the extended application-owned HTTP retry Heartbeat. Pending/configuration failures remain visible in the protected admin UI and stored leads remain durable.
