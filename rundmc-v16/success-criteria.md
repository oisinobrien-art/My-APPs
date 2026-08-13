# RunDMC V16 success criteria

A run is good when:

- Context (ticket + comments + account state + brain index + both theme/
  procedure indexes) was gathered before any hypothesis was committed.
- The hypothesis was formed from the customer's own words first, then
  confirmed or corrected against cells (or, in fallback, themes) — never
  seeded by either.
- Recall loaded only cells matching the hypothesis's tags, not the whole
  brain; if no cells matched, the fallback read at most 3 candidate theme
  files, not more.
- The simplest plausible cause was tested before any complex one.
- Security pre-flight passed before any refund language or admin
  recommendation.
- The category-appropriate confidence threshold was looked up and respected,
  not a flat 8/10 — fact tier always, advisory tier only after the fact tier
  cleared.
- Below threshold, the run stopped at the step 7 checkpoint with the draft,
  confidence, and a named reason (evidence gap vs. genuine ambiguity) rather
  than either drafting anyway or dead-ending with just a checklist.
- Every step 7 round was a stop for Oisin's A/B/C call — no autonomous retry
  — and fetched only the new delta, not the full context again.
- The customer draft, once produced, was in Oisin's voice, in Zendesk format,
  draft-only, with no Decagon mention.
- No cell or theme file was written during the run. Any proposed write was
  shown as a `Proposed:` block and only applied after an explicit yes at the
  final gate; on yes, applied and printed in a `Changed:` block.
- A run that discovered something empirical and got a "C" acceptance without
  a learn proposal at step 8 is a miss — the point of the loop is that the
  next similar ticket costs less than this one.
