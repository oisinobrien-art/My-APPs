# RunDMC V16 — framework stage

This folder is the next iteration of the `rundmcv13` Zendesk support skill.
It is **not yet wired up to your real ticket workflow** — this is the
skill definition, brain schema, and threshold config only.

## What's here

- `SKILL.md` — the skill itself (name/description frontmatter + the full
  loop). See its "What changed from V13" section for the summary.
- `CHANGELOG.md` — history, V12 through V16.
- `success-criteria.md` — what a good run looks like.
- `brain/` — the new cell/index layer:
  - `INDEX.md` — grep target for recall, currently empty.
  - `cells/_TEMPLATE.md` — copy this to write a new cell.
  - `cells/_EXAMPLE.md` — one worked example (illustrative only, not indexed),
    built from a theme already bundled in this sandbox, to show the schema
    end to end.
  - `config/confidence-thresholds.md` — category to confidence-threshold
    table, starting values.
  - `MIGRATION.md` — the guide for the next phase: transposing facts from
    your real 62 theme files into cells.

## Why it's a separate folder, not an edit to rundmcv13

This session runs in the cloud and has no access to your Mac's filesystem,
where the real `runDMC` repo and its 62 theme files actually live
(`/Users/oisinobrien/Desktop/My APPs/runDMC/`). Everything here was built
without reading or modifying that real data.

## Next steps

1. Review `SKILL.md` and `brain/config/confidence-thresholds.md` — adjust
   anything before it goes live (thresholds, categories, wording).
2. Copy `brain/` into your real `runDMC` repo alongside the existing
   `themes/`, `procedures/`, `learning/`, `references/` folders.
3. Copy `SKILL.md` (renamed as needed) into your local skills location to
   register V16 alongside V13.
4. Run a normal Claude Code session on your machine (with the Filesystem MCP
   connected) and follow `brain/MIGRATION.md` to migrate a pilot batch of
   5-10 high-volume themes into cells before doing the rest.
