# RunDMC brain — cell index

One line per cell. This file is grepped at step 3 of the loop (recall) — never
loaded as prose, never read in full by a human trying to "browse" it. Add a
line here every time a new cell is written (step 8, on yes).

## Format

```
- RD-NNN | @tag1 @tag2 @tag3 | category | tier | one-line hook → RD-NNN-slug.md
```

- `RD-NNN` — cell id, sequential, never reused even if a cell is later retired.
- `@tags` — grep targets. Tag generously; a cell can carry 2-5 tags.
- `category` — must match a row in `brain/config/confidence-thresholds.md`.
- `tier` — `fact` or `advisory`. Most cells are `fact`.
- hook — the one-line summary shown when this line matches a grep; if this
  alone is enough to resolve the ticket, the cell has done its job without
  ever being opened in full. If the cell has a lookalike (see
  `confused_with` in the cell file), say so in the hook, e.g. "Agency-managed
  guest — NOT the same as in-house guest, see RD-102" — the cheapest place to
  catch a mix-up is before the cell body is even loaded.

## Cells

Pilot batch migrated from 10 of the 62 real themes (see
`brain/MIGRATION.md` §"Pilot status" for source and caveats). 52 themes
still unmigrated — grep here comes back empty for those areas and V16
falls back to reading up to 3 candidate theme files in full, per
`SKILL.md` step 3.

- RD-001 | @billing @invoices @stripe @stigg | billing | fact | Billing has 3 layers (Stripe, Stigg, dashboard) that can disagree → RD-001-billing-three-layers-inconsistent.md
- RD-002 | @billing @invoices @downgrade @stripe | billing | fact | Open invoice after downgrade is prorated charge, draft, or leftover — check Stripe to know which → RD-002-billing-open-invoice-after-downgrade-causes.md
- RD-003 | @billing @invoices @refunds | billing | fact | Invoice with a paid line item already charged — refund path, not void → RD-003-billing-paid-invoice-is-refund-not-void.md
- RD-004 | @billing @invoices @free-plan | billing | fact | Free/Starter plan + open invoice = likely leftover, should be voided → RD-004-billing-free-plan-open-invoice-likely-leftover.md
- RD-005 | @dns @domain @hosting | general-config | fact | Webflow is not a DNS host — only does domain verification + SSL provisioning → RD-005-dns-webflow-not-a-dns-host.md
- RD-006 | @dns @domain @ionos @registrar | general-config | fact | IONOS is Webflow's registrar partner — buying a domain through Webflow sets up DNS automatically → RD-006-dns-ionos-registrar-partner.md
- RD-007 | @dns @domain @records | general-config | fact | Never recite A-record IPs from memory — they can change, link the Help Center article → RD-007-dns-dont-recite-ip-values-from-memory.md
- RD-008 | @dns @ssl @hosting | bug-report | fact | SSL needs correct DNS records, permissive CAA records, and completed propagation → RD-008-ssl-provisioning-requires-dns-caa-propagation.md
- RD-009 | @dns @ssl @caa | bug-report | fact | CAA records silently block SSL — most customers don't know they have one, ask explicitly → RD-009-ssl-caa-records-obscure-ask-explicitly.md
- RD-010 | @dns @ssl @publish | bug-report | fact | SSL won't provision unless the site is published to the custom domain, not just staging → RD-010-ssl-requires-publish-to-custom-domain.md
- RD-011 | @dns @ssl @propagation | bug-report | fact | Check DNS propagation on BOTH root and www — customers often set one but not the other → RD-011-ssl-check-propagation-root-and-www.md
- RD-012 | @dns @ssl @provisioning | bug-report | fact | If DNS/CAA/publish all check out and SSL still fails, un-check/re-check the domain to retrigger → RD-012-ssl-recheck-domain-to-retrigger-provisioning.md
- RD-013 | @cms @csv-import @reference-fields | general-config | fact | CSV reference fields match by slug, not display name — special characters break the match silently → RD-013-cms-csv-reference-matches-by-slug-not-name.md
- RD-014 | @cms @csv-import @reference-fields | general-config | fact | To diagnose a CSV reference mismatch, compare the item's slug field (not name) to the CSV column → RD-014-cms-csv-check-slug-field-not-name-field.md
- RD-015 | @cms @csv-import @reference-fields @multi-reference | general-config | fact | Multi-reference fields need comma-separated slugs with no spaces → RD-015-cms-csv-multi-reference-comma-separated-slugs.md
- RD-016 | @cms @csv-import @reference-fields @slugs | general-config | fact | Renamed CMS items keep their original slug — customer doesn't realize name and slug diverged → RD-016-cms-csv-renamed-items-keep-original-slug.md
- RD-017 | @security @roles @permissions @workspace | security | fact | Owner > Admin (billing, non-destructive) > Member/Reviewer/Guest (technical help only) → RD-017-security-role-permission-hierarchy.md
- RD-018 | @security @verification @roles | security | fact | Always verify identity before checking role — a claimed role is spoofable → RD-018-security-verify-before-trusting-claimed-role.md
- RD-019 | @security @roles @billing @refunds | security | fact | Admin + refund request → help directly, admins can request refunds. ⚠ confusable with RD-020 (cancellation) → RD-019-security-admin-refund-request-proceed.md
- RD-020 | @security @roles @billing | security | fact | Admin + plan cancellation or site deletion → redirect to owner via /OA, do not action. ⚠ confusable with RD-019 (refund) → RD-020-security-admin-cancellation-request-redirect.md
- RD-021 | @security @roles @billing @payment-failure | security | fact | Specific payment failure reason is owner-only, never shared with admin → RD-021-security-payment-failure-reason-owner-only.md
- RD-022 | @security @verification @workspace | security | fact | Verification doesn't carry over to a different workspace mid-ticket → RD-022-security-verification-not-portable-across-workspaces.md
- RD-023 | @security @credentials @sessions | security | fact | Only one active browser session per account — second login logs the first out → RD-023-security-one-session-per-account-enforced.md
- RD-024 | @security @credentials @workspace-members @policy | security | fact | Never suggest sharing credentials — recommend workspace members instead → RD-024-security-never-suggest-credential-sharing.md
- RD-025 | @security @credentials @investigation | security | fact | Investigate shared-credential disputes via OpenSearch/Datadog login session history → RD-025-security-shared-credential-investigation-login-history.md
- RD-026 | @security @credentials @activity-log @self-serve | security | fact | Self-serve workspaces have no per-user activity log — "who did what" can't be reconstructed → RD-026-security-selfserve-no-peruser-activity-log.md
- RD-027 | @siteconfig @archive @deletion | general-config | fact | Archive covers most "delete" requests — unpublishes, frees a slot, keeps data recoverable. ⚠ confusable with RD-028 (permanent deletion) → RD-027-archive-solves-most-delete-requests.md
- RD-028 | @siteconfig @deletion @security | security | fact | Permanent deletion needs explicit written owner consent + backline escalation — never self-serve. ⚠ confusable with RD-027 (archive); requires RD-029 → RD-028-permanent-deletion-requires-consent-and-backline.md
- RD-029 | @siteconfig @deletion @security @roles | security | fact | Only the workspace owner can request permanent deletion or workspace archiving → RD-029-deletion-only-owner-can-request.md
- RD-030 | @siteconfig @archive @free-plan @billing | general-config | fact | Free plan capped at 2 unhosted sites — a common hidden reason for "delete" requests → RD-030-archive-free-plan-unhosted-site-limit.md
- RD-031 | @siteconfig @deletion @gdpr @compliance | security | fact | GDPR deletion requests route through a separate compliance process, not the general delete path → RD-031-gdpr-deletion-separate-compliance-path.md
- RD-032 | @siteconfig @workspace @archiving @security | security | fact | Workspace archiving is destructive and typically Legal/T&S-initiated, not a customer self-request → RD-032-workspace-archiving-is-legal-tns-initiated.md
- RD-033 | @ecommerce @checkout @payments @stripe | bug-report | fact | Most checkout failures are payment-provider-side (Stripe/PayPal), not Webflow → RD-033-checkout-failures-usually-payment-provider-side.md
- RD-034 | @ecommerce @checkout @diagnosis | bug-report | fact | Reproduce checkout yourself first — if it completes, the issue is customer-specific → RD-034-checkout-reproduce-first-to-isolate-side.md
- RD-035 | @ecommerce @checkout @corrupt-product | bug-report | fact | One product always fails checkout while others work — corrupt product, recreate it → RD-035-checkout-corrupt-product-recreate-fix.md
- RD-036 | @ecommerce @checkout @payments | bug-report | fact | Never promise to fix a card decline — Webflow can't override the payment provider → RD-036-checkout-cant-override-card-declines.md
- RD-037 | @api @rate-limit @plan | bug-report | fact | Data API rate limit — Starter 16/min, CMS/Ecommerce/Business 120/min → RD-037-api-rate-limits-by-plan.md
- RD-038 | @api @rate-limit @publish | bug-report | fact | Publish endpoint has its own limit — 1 publish/minute/site regardless of plan → RD-038-api-publish-endpoint-separate-limit.md
- RD-039 | @api @rate-limit @parallel-requests | bug-report | fact | Rate limit is per-site, not per-token — parallel processes share the same budget → RD-039-api-rate-limit-per-site-not-per-token.md
- RD-040 | @api @rate-limit @advice | bug-report | fact | Suggest backoff/retry before plan upgrade — cheaper fix, try it first → RD-040-api-suggest-backoff-before-upgrade.md
