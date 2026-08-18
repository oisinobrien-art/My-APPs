# Data handling

Required for Marketplace review. This describes what actually happens in this codebase, not aspirational policy — if the code changes, update this file in the same PR.

## What's stored

| Data | Where | Notes |
|---|---|---|
| OAuth access/refresh tokens | `SiteConnection.accessTokenEnc` / `refreshTokenEnc` | AES-256-GCM encrypted at rest (`src/lib/encryption.ts`), keyed by `TOKEN_ENCRYPTION_KEY`. Never logged, never returned in any API response (see the `SITE_CONNECTION_SUMMARY_SELECT` allowlist in `src/lib/db/scoped.ts`, which excludes them by construction). |
| Site names/ids, form names/schemas | `SiteConnection`, `Form` | Metadata, not customer-submitted content. |
| Form submissions — name, email, message, and the full raw field map | `Submission.name` / `.email` / `.message` / `.dataJson` | This is customer (the site visitor's) personal data — names, emails, and free-text message content submitted through the connected site's forms. It is cached in Form Vault's database specifically so "all submissions, all time" is a fast local query instead of a live, repeatedly-paginated call to Webflow on every page load. |
| Canonical form grouping decisions | `CanonicalFormGroup`, `FormMatchSuggestion` | Our own metadata about which raw forms represent the same logical form; not customer content. |

## Retention

- Submission data is retained for as long as the site stays connected. There is no separate TTL/expiry job — retention is tied to the connection, not to submission age, since the entire point of the product is "don't lose old submissions."
- No submission data is sent anywhere outside this app's own database (no analytics pipeline, no third-party logging of payloads). Standard request logs (path, status, timing) do not include request/response bodies — see `src/lib/apiError.ts`, which logs only the error message on 500s, and `src/lib/rateLimit.ts` / `src/lib/webflow/client.ts`, neither of which logs response bodies.

## Deletion on uninstall / disconnect

- **Disconnecting a site** (`DELETE /api/sites/[id]`, surfaced via "Manage sites → Disconnect" in the table header) immediately and permanently deletes that `SiteConnection` row. Prisma's `onDelete: Cascade` on every child relation (`Form`, `Submission`, `CanonicalFormGroup`, `FormMatchSuggestion`, `SyncJob` — see `prisma/schema.prisma`) means every form, submission, and grouping decision for that site is deleted in the same transaction. There is no soft-delete, no trash/undo window, and no backup copy retained by this app.
- **Declining a site in the Picker screen** (unchecking it before confirming) never persists submission data for it in the first place beyond the lightweight forms-schema preview fetched to show "{N} forms detected" — see `/api/sites/select`, which deletes the unselected `SiteConnection` rows outright.
- **Uninstalling the Marketplace app from Webflow** revokes the OAuth grant on Webflow's side, which makes the stored access token unusable for further API calls (sync will start failing with an auth error, surfaced as `syncStatus: ERROR` in the UI), but does **not** by itself delete the already-synced data in Form Vault's database — Webflow doesn't push an uninstall webhook this app currently listens for. Today, deleting the data on uninstall requires the user to click Disconnect explicitly. **This is a gap worth closing before Marketplace submission**: either register for Webflow's app-uninstall webhook (once its contract is confirmed against current docs — this environment couldn't verify it, same caveat as the sync-webhook decision in `PRODUCT_DECISIONS.md`) and delete the `SiteConnection` automatically on receipt, or treat a sustained `ERROR` sync status past some threshold as an uninstall signal and prompt the user. Flagging rather than silently shipping a "we delete on uninstall" claim that isn't actually wired up yet.

## Demo mode

`DEMO_MODE_ENABLED=true` exposes `GET /api/demo/login`, which seeds a fixed, clearly-synthetic demo account (`seedDemoAccount` in `src/lib/demo/seedDemoAccount.ts`) with fabricated site/form/submission data — no real customer data is ever used or exposed via this path. Turn `DEMO_MODE_ENABLED` off (or leave it unset) once Marketplace review is complete, unless there's an ongoing reason for reviewers to keep re-testing it.

## Encryption & transport

- HTTPS is expected end-to-end in production (enforced by whatever host this is deployed to, e.g. Vercel's automatic TLS) — nothing in the app code makes an insecure HTTP call to Webflow (all API calls in `src/lib/webflow/client.ts` and `src/lib/webflow/oauth.ts` hit `https://api.webflow.com` / `https://webflow.com`).
- Session cookies and the short-lived OAuth `state`/pending-batch cookies are `httpOnly`, `sameSite: lax`, and `secure` in production (`src/lib/auth/session.ts`, `src/lib/auth/oauthState.ts`, `src/lib/auth/pendingBatch.ts`).
- Tokens are encrypted at rest (see above) — a database dump or backup does not expose usable Webflow credentials without `TOKEN_ENCRYPTION_KEY`, which should be stored as a deploy-platform secret, not in the repo.
