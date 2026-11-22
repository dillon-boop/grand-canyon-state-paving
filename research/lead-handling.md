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
