# Form Vault

A Webflow Marketplace app. It OAuths into a Webflow site, syncs that site's forms and submissions, and gives you one unified, filterable, searchable table across every form on the site — fixing the bug where renaming a form silently orphans its old submissions behind a new `form_id`. Connect more than one site over time and the table unions submissions across all of them.

Full product/design spec: `design_handoff_form_vault/README.md` (design prototype handoff, not part of this repo — see "Design fidelity" below for what was and wasn't carried over).

## Stack

Next.js 16 (App Router) + TypeScript, PostgreSQL via Prisma 6, deployed as a single hosted web app (Vercel-shaped, but nothing here is Vercel-specific except `vercel.json`'s cron config).

This repo (`My-APPs`) previously only held small static, client-side apps deployed to GitHub Pages (see `../balance-trainer`). Form Vault needs a real server, a database, and OAuth secrets, so it's its own self-contained app in this `form-vault/` directory with its own `package.json`, deployed separately — it is **not** a static site and can't be hosted the way the rest of the repo is.

## Setup

### 1. Install dependencies

```bash
cd form-vault
npm install
```

### 2. Database

Local Postgres via Docker:

```bash
docker compose up -d
```

(Or point `DATABASE_URL` at any Postgres instance — see `.env.example`. Prisma 6's classic `datasource { url = env("DATABASE_URL") }` is used, no separate `prisma.config.ts` needed.)

Copy the env template and fill in the values described below, then run the migration:

```bash
cp .env.example .env
npx prisma migrate deploy   # or `npm run prisma:migrate` for a dev migration
```

### 3. Register the Webflow OAuth app (Data Client)

1. Go to your Webflow Developer Workspace → **Apps** → **Build an App**.
2. Choose **Data Client** (not a Designer Extension).
3. Set the redirect URI to exactly match `WEBFLOW_REDIRECT_URI` below, including protocol/host/path (e.g. `https://your-domain.com/api/auth/callback`).
4. Request scopes `sites:read` and `forms:read` only — this app never asks for a workspace-level grant (see `docs/SECURITY.md`).
5. Copy the generated Client ID / Client Secret into your env.

### 4. Environment variables

See `.env.example` for the full list with generation commands (`openssl rand -base64 32` for the two secrets). Summary:

| Var | Purpose |
|---|---|
| `DATABASE_URL` | Postgres connection string |
| `WEBFLOW_CLIENT_ID` / `WEBFLOW_CLIENT_SECRET` / `WEBFLOW_REDIRECT_URI` | From step 3 |
| `SESSION_SECRET` | Signs the first-party session cookie |
| `TOKEN_ENCRYPTION_KEY` | AES-256-GCM key for encrypting stored OAuth tokens at rest |
| `CRON_SECRET` | Bearer token the sync cron must present to `/api/cron/sync` |
| `SYNC_INTERVAL_MINUTES` | How often incremental sync runs (default 5; must match your scheduler) |
| `DEMO_MODE_ENABLED` | Exposes the reviewer demo login when `"true"` — see below |

### 5. Run it

```bash
npm run dev
```

Visit `http://localhost:3000`. Click **Connect with Webflow** to run the real OAuth flow, or use the demo login (next section) to skip straight to a seeded table.

### 6. Background sync

`/api/cron/sync` needs something external hitting it on a schedule — it does not run itself. On Vercel, `vercel.json` already configures a cron job (`*/5 * * * *`) that Vercel calls with `Authorization: Bearer $CRON_SECRET` automatically once `CRON_SECRET` is set as a project env var. Anywhere else, point any scheduler (a plain crontab + `curl`, GitHub Actions, etc.) at:

```bash
curl -X POST https://your-domain.com/api/cron/sync -H "Authorization: Bearer $CRON_SECRET"
```

A site's *first* full sync doesn't wait for this — it kicks off immediately in the background when you confirm site selection on the Picker screen (see `src/lib/sync/trigger.ts`).

## Demo mode (for reviewers, or to try it without a live site)

With `DEMO_MODE_ENABLED=true`, the Connect screen shows a small "Reviewing this app for Webflow? Try the seeded demo instead" link that hits `GET /api/demo/login`. It seeds a fixed demo account with three fake sites, several forms — including two intentional same-schema/different-name pairs so you can see form-rename detection and the confirm/reject UI actually working — and ~20 submissions, then drops you straight on the Table screen. No real Webflow account or credentials involved. Idempotent: hitting it again reuses the same demo account rather than creating a new one.

You can also seed the same data for local dev without going through the API:

```bash
npm run db:seed
```

Turn `DEMO_MODE_ENABLED` off for a real production deploy once Marketplace review no longer needs it.

## Screens

Exactly the three from the design handoff — Connect, Sites & Forms Picker, Unified Submissions Table (banner, filter drawer, empty state) — plus one addition beyond the pixel spec: a **"Form groups" / "Review renames (N)"** panel (`src/components/RenameReviewPanel.tsx`), reachable from the table header. The handoff's three screens don't include a UI for confirming/rejecting detected form-renames or manually merging/renaming groups, but the build spec explicitly requires canonical merging to be user-confirmable and the mapping to be "editable later from the UI" — this panel is that surface. Flagging it here since it wasn't in the original pixel spec.

### Design fidelity

Colors, spacing, type scale, and component shapes are recreated from the handoff's design tokens (`design_handoff_form_vault/README.md` → "Design Tokens"). Webflow's actual Brand Studio Design System bundle and WF Visual Sans font files are internal assets and aren't bundled into this public app — the handoff itself says to substitute equivalent primitives if you don't have DS bundle access, so `src/app/globals.css` hand-recreates the tokens/typography classes with a system-font stack, and `src/components/{Button,Checkbox,Tag}.tsx` hand-recreate the DS components used. The prototype's "app panel floating over a fake host Webflow dashboard" chrome is dropped (it was staging/demo chrome, not real product surface) in favor of the same panel rendered as a real standalone page.

## Architecture

- **OAuth**: `src/lib/webflow/oauth.ts` (authorize URL, code exchange, refresh), `src/app/api/auth/{login,callback,logout}/route.ts`.
- **Identity**: no password login — a first-party `User` + signed session cookie is minted on first connect (`src/lib/auth/session.ts`). Best-effort de-duplication against Webflow's own authorizing-user email is attempted but unverified against live docs — see the caveat in that file.
- **Sync**: `src/lib/sync/syncSite.ts` does the paginated forms + submissions fetch and upsert; `src/lib/sync/trigger.ts` kicks it off in the background via Next's `after()`; `/api/cron/sync` is the durable, scheduler-driven fallback/steady-state path.
- **Canonical form grouping**: `src/lib/canonicalGrouping.ts` — Jaccard similarity over normalized field-name/type sets, `FormMatchSuggestion` rows for anything above threshold, never auto-merged. `src/components/RenameReviewPanel.tsx` is the confirm/reject/manual-merge/rename UI.
- **Multi-tenant isolation**: `src/lib/db/scoped.ts` is the only module allowed to query customer data, and every function threads the caller's `userId` into the query itself. See `docs/PRODUCT_DECISIONS.md` §3.
- **API surface**: `src/app/api/**` — OAuth, sites (list/pending/select/disconnect), forms, canonical-groups, submissions (filtered), export (CSV), cron/sync, demo/login.

## What's genuinely unverified

Network access to `developers.webflow.com` was unavailable while building this (the build environment's egress proxy blocked the domain), so none of the following could be checked against current live docs, despite the spec asking for that check:

- Whether `GET /beta/sites/{site_id}/form_submissions` is still at that path / still beta.
- Exact OAuth token-expiry/refresh behavior for Data API v2.
- The exact response shape of `GET /v2/token/introspect` (used only for best-effort account de-duplication — failure here just means two Form Vault accounts for one Webflow user, not a functional bug).
- The `form_submission` webhook's registration flow, payload, and required scope (see `docs/PRODUCT_DECISIONS.md` §2 for why polling shipped instead).

Every place this matters has a comment pointing back here. **Before submitting to the Marketplace, someone with normal network access needs to check these against https://developers.webflow.com/data/reference and https://developers.webflow.com/data/docs/marketplace-guidelines.**

Also unverified for the same reason: this was never run against a real Webflow site/account. All 20 API routes and all 3 screens were exercised end-to-end against a real local Postgres database using the seeded demo account (see `docs/` and the commit history for what was checked), which validates the whole app's own logic (OAuth token storage/encryption round-trip excepted, canonical grouping, filtering, CSV export, multi-tenant isolation) — but the actual Webflow API integration itself (request/response shapes in `src/lib/webflow/types.ts`) is only as correct as this document's caveats above.

## Definition of done — status

- [x] All three screens working end-to-end against real fetched/synced data (verified via the demo account; the underlying Webflow API calls are unverified per above).
- [x] Full pagination implemented for forms/submissions (`syncAllSubmissions` in `src/lib/sync/syncSite.ts` loops until a short page or a matching `pagination.total`).
- [x] Canonical form merge is user-confirmable (`RenameReviewPanel`), never automatic.
- [x] CSV export matches the column order (Form, Site, Submitted, Name, Email, Message) and reuses the prototype's Blob + `<a download>` approach client-side (`src/lib/csv.ts` + `TableScreen.handleDownload`), plus a server-side `/api/export` equivalent.
- [x] `docs/DATA_HANDLING.md`, `docs/PRODUCT_DECISIONS.md`, `docs/SECURITY.md` written.
- [ ] Verified against a real Webflow account with more data than one API page — not possible from the environment this was built in (no network access, no Webflow credentials). Needs to happen before submission.
