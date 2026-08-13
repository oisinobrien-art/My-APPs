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

(empty — no cells written yet. This is the framework stage; see
`brain/MIGRATION.md` for how this file gets populated from the existing 62
theme files, and see `SKILL.md` step 3 for what V16 does when a grep here
comes back empty: it falls back to reading up to 3 candidate theme files in
full, exactly as V13 does today.)
