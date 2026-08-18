# Security notes

Written against Webflow's Marketplace review requirements. Cross-check the live guidelines before submitting — they change — at:
- https://developers.webflow.com/data/docs/marketplace-guidelines
- https://developers.webflow.com/data/docs/submitting-your-app

This environment had no network access to `developers.webflow.com` while building (the sandbox's egress proxy blocked the domain outright), so **nothing in this repo has been checked against the current live guidelines** — that check still needs to happen, by a person with a normal network connection, before submission.

## Scopes

- Requests only `sites:read` and `forms:read`, at site level (`src/lib/webflow/oauth.ts`). No workspace-level scope is ever requested. Webflow's own authorization screen is what lets the installing admin pick which specific site(s) to grant — this app doesn't add any additional site-selection UI of its own before that point.
- If a future feature needs a broader scope (e.g. registering webhooks — see `docs/PRODUCT_DECISIONS.md`), that's a deliberate, visible change to `OAUTH_SCOPES` in `oauth.ts`, not something to bundle in quietly.

## Tokens

- Never logged: no `console.log`/`console.error` call in the codebase includes a raw access or refresh token. Errors from Webflow API calls (`src/lib/rateLimit.ts`, `src/lib/webflow/client.ts`) log status codes and response bodies, not the request headers that carried the token.
- Never returned to the client: `src/lib/db/scoped.ts`'s `SITE_CONNECTION_SUMMARY_SELECT` is an allowlist of fields that excludes `accessTokenEnc`/`refreshTokenEnc` — every site-listing API route goes through it rather than a raw `select: { ... }` per call site, so a future route can't accidentally leak a token by using `include` instead of `select`.
- Encrypted at rest with AES-256-GCM (`src/lib/encryption.ts`); the encryption key (`TOKEN_ENCRYPTION_KEY`) is a deploy secret, never committed.
- Refreshed transparently when Webflow issues a refresh token and expiry (`getValidAccessToken` in `src/lib/webflow/client.ts`) — see the caveat there and in `oauth.ts` about not having been able to verify Webflow's current token-expiry behavior against live docs.

## Rate limiting & backoff

`src/lib/rateLimit.ts`'s `fetchWithBackoff` wraps every outbound call to Webflow's API (used by everything in `src/lib/webflow/client.ts`): a `429` or `5xx` triggers a retry honoring `Retry-After` when present, exponential backoff otherwise, capped at 5 attempts before surfacing a real error. The cron sync route (`/api/cron/sync`) also processes sites sequentially rather than in parallel, so a tenant with many connected sites doesn't fan out a burst of concurrent requests against a single access token's rate limit.

## Multi-tenant isolation

See `docs/PRODUCT_DECISIONS.md` §3 — every data-access path is scoped to the session's `userId` at the query layer, not just at the UI layer. Worth an explicit adversarial pass (try to read/mutate another tenant's `siteConnectionId` from a second test account) before submission.

## Input validation

- Every mutating API route validates its body with `zod` (`src/app/api/sites/select/route.ts`, `src/app/api/canonical-groups/route.ts`) rather than trusting shape.
- `src/lib/apiError.ts` maps unexpected errors to a generic `500 Internal server error` — stack traces and internal messages are logged server-side (`console.error`) but never included in the HTTP response body.
- CSV export (`buildCsv` in `src/lib/csv.ts`) quotes every field and doubles internal quotes, so submitted form content containing commas, quotes, or newlines can't break the CSV structure. It does not attempt to neutralize formula-injection payloads (a cell starting with `=`, `+`, `-`, `@` that a spreadsheet app might execute as a formula on open) — if this matters for your threat model, prefix such values with a `'` before writing them, a one-line change in `buildCsv`.

## OAuth CSRF

The authorization-code flow round-trips a random `state` value stored in a short-lived, httpOnly cookie (`src/lib/auth/oauthState.ts`) and rejects the callback if the returned `state` doesn't match — standard OAuth CSRF protection.

## Dependency hygiene

`npm audit` was run during development and came back clean (0 vulnerabilities) as of the versions pinned in `package.json` — re-run it periodically, especially before a Marketplace submission, since that's a point-in-time check.

## Known gaps to close before submission

1. **Uninstall handling** doesn't currently delete data automatically — see `docs/DATA_HANDLING.md`.
2. **Webhook contract** (submissions and/or uninstall events) was never verified against live docs from this environment — see `docs/PRODUCT_DECISIONS.md`.
3. Run this repo through the `security-review` process (or an equivalent manual pass) as a second, independent check before submission — this document is written by the same person who wrote the code it's describing, which is a real limitation.
