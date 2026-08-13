# RunDMC CHANGELOG

## V16 pilot migration (13 Aug 2026)

- Migrated 40 cells (RD-001 through RD-040) from 10 themes spanning billing,
  security, general-config, and bug-report categories. Indexed in
  `brain/INDEX.md`. See `brain/MIGRATION.md` "Pilot status" for exactly
  which themes, the source caveat (migrated from the bundled V9-baseline
  corpus, not the real Mac repo directly), and what's still untouched
  (52 of 62 real themes, plus 6 newer ones never in this bundle).
- Two real disambiguation pairs surfaced from real content: RD-019/RD-020
  (admin refund vs. cancellation request) and RD-027/RD-028 (archive vs.
  permanent deletion) — both using `discriminator`/`confused_with` for
  genuine lookalike cases, not the earlier hypothetical example.
- Themes were picked for category spread, not ticket volume — no volume
  data available from this session. Re-prioritize the remaining 52 against
  real ticket frequency before continuing.

## V16 (13 Aug 2026) — framework stage

- Added `brain/` — a tagged cell/index layer (`INDEX.md`, `cells/RD-NNN-*.md`,
  `config/confidence-thresholds.md`) alongside the existing `themes/`,
  `procedures/`, `learning/`, `references/`. Diagnosis (step 3) greps the
  index and loads only matching cells instead of up to 3 full theme files.
  Ships empty at this stage — see `brain/MIGRATION.md`. Graceful fallback: no
  cell match falls back to V13's full-theme-file read, so V16 is usable
  immediately and gets cheaper as cells accumulate.
- Confidence gate is now per-category (`brain/config/confidence-thresholds.md`)
  instead of one global 8/10 cutoff. Fact-bearing categories (billing,
  bandwidth, refunds, security) always require near-certainty. Advisory
  categories split into a fact tier (e.g. "is this actually a bug on our
  side") and a lower advisory tier reachable only after the fact tier clears.
- Medium-confidence dead-stop (V13 step 9: present checks, end the run)
  replaced with a bounded, human-gated refine loop (step 7): show the draft,
  confidence, and why it's stuck (evidence gap vs. genuine ambiguity, named
  explicitly), then stop for Oisin's A (skill takes the next step) / B (Oisin
  supplies the answer to the skill's ranked checks) / C (accept) call. Every
  round is a stop — no autonomous retry — and every round fetches only the
  new delta.
- Write-back (V13 step 11, now step 8) proposes cells in addition to
  theme-file edits: new-fact cells, correction-rule cells (first guess needed
  fixing), and tool-routing cells (an external lookup is what resolved it).
  Same yes/no gate V13 used; nothing is written before it.
- Living-file root, hard rules, security pre-flight, simplicity ladder,
  "confirm not seed" guardrail, drafting voice, and Zendesk draft format
  carried over from V13 unchanged.
- Added disambiguation fields to the cell schema: `discriminator`,
  `confused_with`, `combine_with`. Fixes the case where two cells share every
  tag but resolve differently (e.g. agency-managed vs in-house team guest) —
  recall now must check a named discriminating fact before applying either,
  rather than picking whichever cell tag-matched first. See
  `brain/cells/_EXAMPLE-DISAMBIGUATION.md` and SKILL.md's "Disambiguating
  similar signals" section.
- Harvested three operating rules from the `neurodynamicbrain` cells copied
  into this repo (not the domain-specific ones — Terraform/EKS/ffmpeg don't
  transfer, brain-hygiene rules do): recall is never skipped even on a
  simple-looking ticket (from B-128), the skill file stays a thin router and
  never holds a fact directly (from B-061), and a new `brain/MAINTENANCE.md`
  covering cell lifecycle and ID discipline (from B-022).

## V13 (7 Jul 2026)

- Tail of the loop reordered. Diagnosis is presented at step 9; the customer
  draft moves to the second-last step (step 10) and is rendered in Markdown
  for Zendesk's agent Markdown mode so links, lists, and line breaks survive
  the paste.
- Skill/theme writes are opt-in. All gap-writes move to a final step (step 11)
  behind a yes/no gate. Nothing is written during the run. Reverses V12's
  silent auto-edit and lands between V11 (proposal file) and V12 (silent
  edit): propose in the run, write only on yes.
- Draft step loads references/reply-style.md (trimmed style sheet, ~1,600
  tokens) at high confidence only, immediately before writing. Not loaded
  during diagnosis.
- Zendesk draft format set to Markdown (Oisin confirmed 7 Jul 2026, agent
  Markdown mode). Arrows must stay inline so a line-leading `>` is not read as
  a blockquote.

## V12 (29 Jun 2026)

- Living files (themes, procedures, learning, references) moved to the local
  git-tracked `runDMC` repo at `/Users/oisinobrien/Desktop/My APPs/runDMC/`.
  Read via Filesystem tools. Google Drive dependency removed entirely.
- Fixes V11's missing `procedures/` directory: the 9 procedure files from the
  V9 bundle are seeded into the repo.
- Theme corpus = 56 V9-baseline themes + 6 newer repo themes = 62 total.
- Loop reordered: independent hypothesis is formed from the customer's words
  and account state BEFORE any theme is read. Themes confirm or correct,
  never seed. Targets the logged QA failures (premature solves, billing
  over-offers).
- Gap handling: V12 edits the relevant theme file in place via
  `Filesystem:edit_file`, prints a `Changed:` block each run, and relies on
  git as the audit trail. No `suggested-changes.md` proposal queue.

## Known follow-ups (carried from V13, still open)

- The 6 newer themes are listed in `themes/_index.md` as basic auto-generated
  entries pending enrichment (trigger phrases + sibling cross-references).
- Sibling cross-references to wire: billing-open-invoice-during-sales-motion
  <> billing-downgrade-open-invoice-check; dns-email-blacklist-not-webflow <>
  dns-webflow-is-not-a-dns-host; cms-csv-delimiter-locale-import-fail <>
  cms-csv-import-reference-field-mismatch. Worth doing as part of the V16
  migration (see brain/MIGRATION.md step 5) rather than separately.
- V16 cell migration itself: framework is in place, 0 of 62 themes migrated.
  See brain/MIGRATION.md for the pilot-first plan.
