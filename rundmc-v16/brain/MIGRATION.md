# Migrating themes into cells

This has to be run from a Claude Code session on Oisin's machine, with the
Filesystem MCP connected to the real `runDMC` repo
(`/Users/oisinobrien/Desktop/My APPs/runDMC/`). It cannot be done from a cloud
session — the theme files live only on that machine. This guide is what to
hand that session.

## Pilot status (done from this cloud session, RD-001 through RD-040)

40 cells across 10 themes are already migrated and indexed — see
`brain/INDEX.md`. Two important caveats about this pilot batch:

1. **Source**: migrated from the bundled V9-baseline theme corpus in this
   sandbox, not the real Mac repo directly (no filesystem access to it from
   here). Per your own V12 CHANGELOG, that bundle IS 56 of the real 62
   themes as of 29 Jun 2026 — genuine content, not placeholders — but if any
   of these 10 got edited by a gap-write since then, the real theme file may
   have since diverged slightly from what got migrated here. Worth a quick
   diff against the real files before trusting these blindly.
2. **Themes migrated**: `billing-downgrade-open-invoice-check`,
   `dns-webflow-is-not-a-dns-host`, `dns-ssl-not-provisioning`,
   `cms-csv-import-reference-field-mismatch`,
   `security-role-permissions-mismatch`, `security-shared-credentials`,
   `siteconfig-permanent-deletion-request`,
   `admin-archive-vs-delete-confusion`, `ecommerce-checkout-failures`,
   `api-rate-limit-429`. Picked for category spread (billing, security,
   general-config, bug-report), not ticket volume — no volume data was
   available from this session. **Reorder this list against your real
   ticket volume before doing the remaining 52** — if a low-volume theme
   from this batch turns out to matter less than a high-volume one still
   untouched, prioritize the untouched one next.
3. **Two real disambiguation pairs came out of this batch**, not just the
   earlier hypothetical example: RD-019/RD-020 (admin refund request vs.
   admin cancellation request — same role, same billing domain, opposite
   outcome) and RD-027/RD-028 (archive vs. permanent deletion — same
   customer phrasing "delete my site," opposite outcome). Both use
   `discriminator`/`confused_with` for real. Worth reading as a model for
   the next batch.
4. **Still untouched**: the other 52 of the 62 real themes, plus the 6
   newer ones that were never in this bundle at all (siblings called out in
   CHANGELOG.md's "Known follow-ups": the DNS and CMS cross-reference pairs
   — worth checking whether any of RD-005 through RD-016 already cover
   them).

## Do not do all 62 themes at once

Pilot on 5-10 of the highest-volume themes first. Validate that the cells
actually get grepped and matched correctly, and that real ticket runs get
cheaper and at least as accurate, before migrating the rest. If the pilot
shows a problem with the schema or the tagging approach, it's much cheaper to
fix in 10 files than in 62.

## What doesn't change

- Theme files stay exactly where they are and keep their current content.
  They remain the deep reference, loaded in full only for the confirmed
  winning theme at draft time (SKILL.md step 6).
- `themes/_index.md`, `procedures/*.md`, `references/reply-style.md` are
  untouched by this migration.

## What gets extracted

For each theme file being migrated, pull out the discrete, atomic facts —
not the whole document. In the existing theme format these live mainly in:

- **"Gotchas from Alex"** — almost always one fact per bullet, migrate
  directly.
- **"What to check"** — each numbered check that's really a yes/no
  disqualifying signal (not a generic "ask the customer their goal" step)
  becomes a cell.
- **Disqualifying signals buried in "What's happening"** — e.g. a plan-tier
  cutoff, a hard limit, a policy rule stated as fact. Migrate the rule, not
  the surrounding narrative.

Do **not** migrate:

- The symptom pattern / customer phrasing section — that's routing
  information the theme index already provides; a cell isn't the right
  place for it.
- The full customer-facing reply shape — that stays in the theme file. A
  cell is a fact used to build a draft, not a canned paragraph.
- Anything that's really "ask the customer for X" with no yes/no answer of
  its own — that's a question, not a fact. It belongs in the loop's step 4
  (targeted pull) or step 7 (B checkpoint), not in a cell.

## Watch for lookalikes while migrating

Some tickets look identical on the surface but resolve differently depending
on one underlying fact (e.g. an agency-managed workspace guest vs. an
in-house team guest — see `brain/cells/_EXAMPLE-DISAMBIGUATION.md`). While
migrating, if you notice two facts you're extracting could be confused for
each other:

1. Give each its own cell — don't merge them and don't write one as a
   caveat inside the other.
2. Fill in `discriminator` on both: the one checkable fact that tells them
   apart. If it's not something already visible in account state, name
   exactly where to check it (this becomes tool-routing content).
3. Set `confused_with` on both, pointing at each other.
4. Update the index hook line on both to say so explicitly (see
   `brain/INDEX.md`'s format notes) — catching this at the grep stage is
   cheaper than catching it after the full cell is loaded.

If a fact only makes sense combined with another (e.g. a rule that only
applies given some other condition is also true), don't write it as a
standalone absolute cell — use `combine_with` to point at the cell(s) it
depends on instead of folding a compound "if X and Y" statement into one
cell's fact.

## One cell per discrete fact, not one cell per theme

A theme with 4 real gotchas becomes 4 cells, each independently gradable and
independently taggable — not 1 cell that just restates the theme. If a
"fact" needs another fact to make sense (e.g. "default to archive unless
GDPR" depends on knowing what archive does), write both as separate cells and
link them via `Related:` rather than folding one into the other's prose.

## Steps, per theme

1. Read the theme file in full.
2. List each candidate fact (see "What gets extracted" above).
3. For each: copy `cells/_TEMPLATE.md`, fill in `id` (next unused `RD-NNN`),
   `tags`, `category` (must exist as a row in
   `brain/config/confidence-thresholds.md` — add a new row first if it
   doesn't), `tier`, `scope`, `source_theme`, `hook`, and the body.
4. Add one line to `brain/INDEX.md` in the documented format.
5. Cross-link related cells within the same theme, and across themes where
   the known sibling cross-references already exist (V13's CHANGELOG lists a
   few pending ones, e.g. billing-open-invoice-during-sales-motion <>
   billing-downgrade-open-invoice-check — migrate both sides when either is
   touched).
6. Do not edit or delete the source theme file.

## After the pilot

Once 5-10 themes are migrated and a handful of real tickets have run through
V16 against them, check:

- Did recall (step 3) actually find the right cells for real tickets in that
  area, without needing the theme-file fallback?
- Did the draft's confidence and the reasoning shown at step 7 (if triggered)
  make sense against what the cells actually said?
- Rough token comparison: a run using cells vs. the same ticket type under
  V13's full-theme-file read. This is the number that tells you whether it's
  worth finishing the other ~52 themes.

If all three look right, continue theme by theme (or in small batches) rather
than committing to migrating everything in one sitting — the corpus is large
enough that steady conversion beats a single long session.
