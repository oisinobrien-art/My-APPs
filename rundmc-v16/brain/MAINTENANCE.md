# Brain maintenance

Rules for keeping `brain/` accurate as it grows past a handful of cells.
Without these, an index and a cell folder drift silently — orphaned index
lines, cells nothing points to, IDs reused for two different facts.

## ID discipline

- Allocate the next `RD-NNN` sequentially. Check the highest ID currently in
  `INDEX.md`, use the next one.
- **Never reuse a retired ID.** If `RD-014` is retired, the next new cell is
  still `RD-0<highest+1>`, not `RD-014` again. A stale cross-reference or an
  old ticket note that still says "RD-014" must never end up pointing at
  unrelated content later.

## Cell lifecycle

A cell moves through these states over time — the state isn't a frontmatter
field to fill in on day one, it's what happens as facts age:

1. **Active** — the normal state. Indexed, correct, in use.
2. **Stale** — the cell names something that may no longer be true (a
   plan name, a limit, a KB article that's since changed). Mark it in the
   cell body: `**STALE — verify**: [what to re-check]`. Don't delete yet;
   a stale flag is a prompt to verify next time this cell's tag matches a
   ticket, not an immediate retirement.
3. **Retired** — confirmed wrong or superseded. Delete the cell file and its
   `INDEX.md` line. Do not leave a placeholder. If another cell supersedes
   it, note the replacement in that cell's body, not in a ghost entry for the
   old one.

## Consolidation

When two cells turn out to say the same thing (this will happen — two
different tickets surface the same fact from two angles), merge into one
cell, keep the lower ID, retire the higher one, and update any
`confused_with`/`combine_with`/`Related` links that pointed at the retired
ID.

## When to check this file

- Every time step 8 (Learn) proposes a new cell, before writing: does an
  existing cell already say this? If yes, that's a consolidation, not a new
  cell.
- Periodically (not every run) — a quick skim of `INDEX.md` for any hook line
  that looks stale relative to current Webflow behavior is enough; this
  doesn't need a scheduled process, just don't let it go unchecked for
  months once the cell count is large.

## A future step worth knowing about, not building yet

Right now every step in the loop (grepping the index, looking up a
threshold, checking a discriminator) is something the model re-derives from
prose in `SKILL.md` on every run. If any of these turns out to be genuinely
deterministic and repeated identically every time, it's worth writing as a
small retained script instead (e.g. a lookup script for
`confidence-thresholds.md` rather than reading and reasoning about the table
each run) rather than re-deriving the same logic from prose indefinitely.
This isn't needed yet at the framework stage — it's worth revisiting once
real usage shows which steps are actually mechanical every time, not a
matter of judgment.
