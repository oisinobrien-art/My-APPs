# Open product decisions

The build spec explicitly flagged three decisions as not mine to make unilaterally. Below is what shipped, why, and how to change it — flagging clearly per the spec's own instruction, since this wasn't decided in a synchronous conversation before building.

## 1. Row selection persists across filter changes

**Shipped: persists.** Checking a row, then narrowing a filter, keeps the row selected even if it's temporarily hidden — matching the design prototype's actual coded behavior. The Download button intersects your selection with whatever's currently visible (`selectedVisible` in `src/components/TableScreen.tsx`), so a selection that's fully hidden by the current filter downloads nothing until you clear the filter back.

Rationale: this supports a "cherry-pick across several filtered views, then export the combined set" workflow, which seemed like the more common power-user case for an export tool. The alternative (reset on filter change) is one line to change — clear `selectedRowIds` inside the `filters` effect in `TableScreen.tsx` — if usage shows people expect the reset instead.

## 2. Sync cadence: polling vs. webhooks

**Shipped: polling**, via `/api/cron/sync` on a `SYNC_INTERVAL_MINUTES` cadence (default 5 min, see `vercel.json` for the Vercel Cron wiring). A first full sync also kicks off immediately after site selection via `after()` (`src/lib/sync/trigger.ts`), so the common case is "data shows up within seconds, then refreshes every few minutes after."

Why not webhooks: Webflow does support a `form_submission` webhook event, but this environment had no network access to `developers.webflow.com` while building (the sandbox's egress proxy blocked it), so the exact registration flow, payload shape, and — critically — whether registering a webhook needs a scope beyond `sites:read`/`forms:read` couldn't be verified. Given least-privilege scoping was a hard requirement, shipping an unverified webhook integration that might silently need a broader grant felt like the wrong tradeoff versus a polling fallback that's simple, verified end-to-end in this repo, and scope-neutral.

If/when someone confirms the webhook contract against current docs, the natural next step is: register a `form_submission` webhook per site on connect, handle it in a new `/api/webhooks/webflow` route that upserts the single submission it describes, and keep the cron job as a lower-frequency reconciliation pass (e.g. hourly) rather than removing it — webhooks can be missed or arrive out of order, so a periodic full re-sync is good hygiene regardless.

Also see: every sync tick re-paginates a site's submissions in full rather than resuming from a cursor, because the beta endpoint's sort order/pagination stability couldn't be verified either — see the comment atop `src/lib/sync/syncSite.ts`. Every write is a upsert keyed on Webflow's own submission id, so re-fetching is correct, just not maximally efficient for very high-volume sites. Worth revisiting once the endpoint's contract is confirmed.

## 3. Multi-tenant data isolation

Confirmed by construction, not by convention:

- Every table that holds customer data (`Form`, `Submission`, `CanonicalFormGroup`, `FormMatchSuggestion`, `SyncJob`) hangs off `SiteConnection`, which belongs to exactly one `User`.
- `src/lib/db/scoped.ts` is the **only** module allowed to query those tables, and every function in it takes the caller's `userId` and threads it into the query itself (`siteConnection: { userId }`) rather than trusting a client-supplied id in isolation. Passing another tenant's `siteConnectionId`/`formId`/`groupId` anywhere in the API returns "not found" or an empty result — never another tenant's rows. See `requireOwnedSiteConnection` and the `requireOwned*` helpers in `src/app/api/canonical-groups/route.ts` for the same pattern applied to mutations.
- Identity is a signed, httpOnly session cookie (`src/lib/auth/session.ts`) — there's no login form, so there's no injectable "which account am I" parameter anywhere in a request body or URL.

This should still get an explicit pass from a second set of eyes (or the `security-review` process) before Marketplace submission — "confirmed by construction" is a design claim, not a substitute for someone trying to break it.
