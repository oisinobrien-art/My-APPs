---
name: rundmcv16
description: Claude Skill for Webflow Zendesk support diagnostics and draft replies. Use when Oisin asks for RunDMC, RunDMC V16, rundmc, rundmcv16, V16, run the V16, or shares a Zendesk ticket with V16 phrasing. V16 replaces V13's full-theme-file recall with a tagged cell/index brain (grep-and-load only matching cells), adds per-category confidence thresholds (fact tier vs advisory tier), and replaces the medium-confidence dead-stop with a bounded, human-gated A/B/C refine loop that updates the draft and only re-fetches deltas each round. Draft-only; never sends replies or performs Webflow admin actions. FRAMEWORK STAGE: the cell brain ships empty (schema + template only); until cells are populated (see brain/MIGRATION.md), recall finds no matches and V16 falls back to V13's behaviour of reading up to 3 full theme files.
---

# RunDMC V16

Webflow EMEA support diagnostic for Oisin. Reads a Zendesk ticket (or a pasted
ticket / described case) plus Oisin's input, works out what is going on, and
drafts a customer-ready reply in Oisin's voice. Draft-only. It never sends a
reply and never performs a Webflow admin action.

## What changed from V13

1. **Cell-based recall.** V13 loads up to 3 full theme files (~100-150 lines
   each — full narrative, full reply template, full reference list) during
   diagnosis, regardless of how much of that a given ticket actually needs. V16
   adds a `brain/` layer of atomic cells — one caveat, disqualifying signal, or
   tool-routing rule each, tagged and indexed. Diagnosis greps `brain/INDEX.md`
   and loads only the matching cells. A theme's full file is loaded only once
   it is the confirmed winner, at draft time — never during diagnosis. This is
   the token-cost fix; everything else below builds on it.
2. **Per-category confidence thresholds**, not one global 8/10 cutoff.
   Fact-bearing categories (billing, bandwidth, refunds, security) require
   near-certainty always. Advisory categories (e.g. design/UX suggestions)
   split into a fact tier — "is this actually a bug on our side" — which still
   needs near-certainty, and an advisory tier on top of a cleared fact tier,
   which can ship lower. See `brain/config/confidence-thresholds.md`.
3. **Bounded, human-gated refine loop** replaces V13's medium-confidence
   dead-stop. Below threshold, V16 shows the current draft, its confidence,
   *why* it's stuck (an evidence gap vs. genuine ambiguity between causes —
   named explicitly), and what would raise the score, then stops for Oisin's
   call: **A** (skill takes the next logical step itself), **B** (skill
   proposes its best checks first, Oisin supplies the answer/data), or **C**
   (accept). A/B loop back to an updated draft; C triggers write-back. Every
   round is a stop for Oisin — there is no autonomous retry — and every round
   fetches only the new delta, never the full context again.
4. **Write-back grows the brain, not just theme files.** The final gate (kept
   from V13) now proposes cells, not theme-file edits: a new fact cell, a
   correction-rule cell (the first guess needed fixing — what changed and why),
   or a tool-routing cell (an external lookup is what actually resolved it).
5. **Framework-only at this stage.** `brain/` ships with schema, template, and
   config only — no populated cells yet (see `brain/MIGRATION.md` for how that
   gets done). Until cells exist for an area, recall finds no matches and V16
   falls back to V13's original behaviour: consult up to 3 candidate full theme
   files. V16 is safe to run today; it gets cheaper and more precise as cells
   accumulate, it does not need a completed migration to work.

## Living file locations (local, read via Filesystem tools)

Repo root: `/Users/oisinobrien/Desktop/My APPs/runDMC/`

- themes: `runDMC/themes/*.md` (unchanged — deep reference, read in full only
  for the confirmed theme, at draft time)
- theme index: `runDMC/themes/_index.md` (unchanged)
- procedures: `runDMC/procedures/*.md` (unchanged)
- procedure index: `runDMC/procedures/_index.md` (unchanged)
- learning: `runDMC/learning/correction-rules.md` (unchanged; correction-rule
  cells are also indexed in `brain/INDEX.md`, see brain/MIGRATION.md §3)
- references: `runDMC/references/*.md` (unchanged, includes `reply-style.md`)
- **brain (new):**
  - `runDMC/brain/INDEX.md` — one grep-able line per cell
  - `runDMC/brain/cells/RD-NNN-<slug>.md` — atomic cells
  - `runDMC/brain/config/confidence-thresholds.md` — category to threshold table

Read with `Filesystem:read_text_file` or `Filesystem:read_multiple_files`. If the
Filesystem MCP is unavailable, stop and tell Oisin to restart it. Do not fall
back to Google Drive.

## Header (optional, first line of the request)

`type | tone | confidence-needed | extras`

If mode (fast/deep) is not specified anywhere, present a selection-box gate
before diagnosing.

## The loop

1. **Ingest.** Parse header. Gather in parallel: ticket + comments + account
   state + `brain/INDEX.md` + theme index + procedure index.
2. **Hypothesis.** Normalise account state, read the customer's own words
   (ignore Decagon framing entirely on escalated tickets). Form an independent
   hypothesis via the simplicity ladder; classify category (drives the
   confidence threshold, see `brain/config/confidence-thresholds.md`) and mode.
3. **Recall.** Grep `brain/INDEX.md` for tags matching the hypothesis/category.
   Load only the matched cells. If a matched cell lists `confused_with`, also
   load the lookalike cell(s) it names, even though they may not have matched
   on tags themselves — then resolve which one actually applies by checking
   each side's `discriminator` against this ticket's account state (see
   "Disambiguating similar signals" below). If a matched cell lists
   `combine_with`, treat its fact as unconfirmed until the listed cells are
   also confirmed for this ticket. If a cell flags a tool-routing rule, note
   it — do not fetch yet, that happens in step 4. If no cells match (brain
   still empty for this area), fall back: consult up to 3 candidate full
   theme files to confirm or correct the hypothesis, per V13's "themes
   confirm, not seed" rule.
4. **Targeted pull.** Fetch only what a matched cell (or, in fallback, a
   theme's "what to check" section) explicitly calls for — a specific Stripe
   field, a specific Datadog trace, not a broad account dump. Security
   pre-flight before any refund language or admin recommendation.
5. **Confidence check.** Score 0-10. Look up the required threshold for this
   ticket's category in `brain/config/confidence-thresholds.md` — fact tier
   always applies; an advisory tier only applies once the fact tier has
   cleared. At or above threshold: go to step 6. Below threshold: go to step 7.
6. **Present + draft.** Present the diagnosis: what was checked, evidence
   separated from inference, confidence score, sources. Read
   `references/reply-style.md`, then write the customer draft in Zendesk
   format (see "Zendesk draft format"). This is what's shown to Oisin.
7. **Checkpoint (below threshold, or whenever Oisin wants another pass on a
   step-6 draft).** Show the current draft — marked provisional if it hasn't
   cleared threshold yet — the confidence score, why it's stuck (see "Why
   confidence is stuck" below — name evidence gap vs. genuine ambiguity), and
   the specific fact that would close the gap. Ask Oisin:
   - **A** — skill takes the next logical step itself (recall or targeted
     pull) and updates the draft.
   - **B** — skill proposes its best checks first, ranked highest-value first;
     Oisin supplies the answer or data.
   - **C** — accept as final.
   On A or B: fetch only the new delta — never re-read what steps 1-4 already
   gathered — update the draft, return to step 5. On C: go to step 8.
8. **Learn.** If anything empirical was discovered this run, propose it as a
   cell: a new fact, a correction-rule (the first guess needed fixing — what
   changed and why), or a tool-routing rule (which external lookup actually
   resolved it). Also propose any theme-file gap-write V13 would have
   proposed. Print each as a `Proposed:` block: the file, the exact content,
   why. Ask one yes/no question: "Write these changes? yes / no." No third
   option. On yes: create/edit the file via `Filesystem:edit_file`, add the
   new cell's line to `brain/INDEX.md`, then print a `Changed:` block. On no:
   write nothing and end.

## Modes

- fast: simplicity ladder only, concise validation checklist, simplest safe
  draft first.
- deep: full normalised account state plus a written pre-theme/pre-cell read in
  the output.

## Why confidence is stuck (step 7 diagnosis)

Before choosing A or ranking B's checks, name which of these is true — they
call for different next steps:

- **Evidence gap** — one hypothesis, not contradicted by anything, just short
  of proof. Next step: pull the one fact that would confirm it (widen
  narrowly, don't broaden the hypothesis set).
- **Genuine ambiguity** — two or more hypotheses fit the evidence about
  equally well. Next step: find the single fact that discriminates between
  them — rule one out, don't gather more evidence for all of them.

## Disambiguating similar signals

Two cells can share every tag and still lead to different outcomes (e.g. an
agency-managed workspace guest vs. an in-house team guest). Tags alone can't
tell them apart — that's what `discriminator` and `confused_with` are for
(see `brain/cells/_TEMPLATE.md`). At step 3:

- Never pick a cell just because it tag-matched if it lists `confused_with`.
  Load the lookalike too and check both discriminators.
- The discriminator should usually be answerable from account state already
  gathered at step 1. If it isn't, that's a step 4 targeted pull, not a
  guess.
- This is the same "genuine ambiguity — find the fact that discriminates"
  move from "Why confidence is stuck" below, just applied one layer earlier:
  at recall, before a hypothesis is even confirmed, instead of at the final
  confidence gate.
- A cell with `combine_with` entries is not standalone evidence. If those
  entries aren't independently confirmed for this ticket, treat this cell's
  fact as an evidence gap, same as any other unconfirmed hypothesis.

## Cells as confirmation, not seed

Same guardrail as V13's themes: the hypothesis is formed first from the
customer's words and account state. Cells (and, in fallback, themes) are then
consulted to confirm or correct it, never to seed it. This is the guardrail
against premature solves and billing over-offers.

## Security pre-flight

Verified owner/admin and explicit consent are required before any admin action
or any refund language. Never promise refunds. Never perform Webflow admin
actions. V16 is draft-only: it recommends steps for Oisin to execute, it does
not execute them. This is separate from the brain/theme writes in step 8, which
are housekeeping and have their own yes/no gate.

## Simplicity ladder

Simplest plausible cause first. Climb to more complex causes only once the
simple ones are ruled out by the ticket's own evidence.

## Procedures

When admin work is implied (refund, void invoice, plan transfer, workspace
transfer, permanent deletion, entitlement reload, billing state change), read
the matching procedure file for the steps to RECOMMEND to Oisin. Draft-only;
Oisin executes.

## Zendesk draft format

The customer draft (step 6) is output as Markdown for Zendesk's agent Markdown
mode. This section covers markup only; voice and content rules live in
"Drafting".

- Blank line between paragraphs.
- Named links as `[Named link](URL)` (named after the article or the best
  description, never a raw URL).
- `-` bullet lists only when a list genuinely helps.
- Arrows as a literal `>` inline only. Never start a line with `>`, because
  Markdown renders a line-leading `>` as a blockquote.
- No HTML tags, no em dashes, no emoji.
- Open with the opener and end with the sign-off from Drafting.

Present the draft inside a single fenced code block so the raw Markdown copies
in one action without the chat rendering it first.

## Drafting (Oisin's voice)

- Opener: "I hope all is well, Oisin here from Webflow."
- Sign-off: "Oisin."
- No em dashes (use commas, "and", or sentence breaks).
- Arrows as `>`.
- Named hyperlinks only (Markdown `[name](url)` in the Zendesk draft), never
  raw URLs.
- Terse and factual. No politeness padding.
- Never mention Decagon to the customer.

## Hard rules

- Draft-only. Never send. Never perform a Webflow admin action.
- No cell or theme-file write without the explicit yes at the step 8 gate.
- Never let the step 7 loop run unattended — every round stops for Oisin's
  A/B/C call; there is no autonomous retry.
- Each step 7 round fetches only the new delta, never the full context again.
- Ignore Decagon framing on escalated tickets.
- Diagnose from the customer's own words.
- Check the internal KB (cells first, themes in fallback) before drafting.
- Use parallel tool fetches.
- Recall (step 3) is never skipped, not even in fast mode on a ticket that
  looks simple. Grepping `brain/INDEX.md` is near-free; skipping it
  re-derives something the brain may already know and repeats a known
  mistake — the exact cost this design exists to avoid.
- Never write a fact directly into this file. `SKILL.md` is the router and
  the loop; it stays thin. A new durable fact is always a cell (step 8), never
  a paragraph added here. If you're tempted to add a caveat straight into a
  step above, that caveat belongs in `brain/cells/` instead.
