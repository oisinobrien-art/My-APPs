<!--
TEMPLATE — not a real cell, not indexed. Copy this file to write a new one.
Delete this comment block in the copy.
-->
---
id: RD-NNN
tags: [tag1, tag2, tag3]
category: billing            # must match a row in brain/config/confidence-thresholds.md
tier: fact                   # fact | advisory — see confidence-thresholds.md
scope: all tickets           # or a specific plan/site condition that limits where this applies
source_theme: themes/some-theme-file.md   # which existing theme this was extracted from, if any
hook: One-line summary shown in the index
discriminator: null          # optional — see "Disambiguation fields" below. Leave null if this cell has no lookalike.
confused_with: []            # optional — [RD-IDs] of cells this one is easy to mistake for.
combine_with: []             # optional — [RD-IDs] that must ALSO hold for this cell's conclusion to apply.
---

# <Short title>

**Fact:** [The caveat, disqualifying signal, or rule, stated plainly and
durably — true next week, useful on another ticket.]

**Why it matters:** [What goes wrong if this is missed — the actual failure
mode, e.g. "customers get quoted the wrong plan" or "creates a billing
dispute."]

**How to apply:** [Concrete check or step. If this is what should trigger a
draft edit, say so directly.]

**Tool routing (if any):** [e.g. "check Stripe subscription.status and the
latest invoice before drafting — ticket text alone is unreliable for this."
Leave out entirely if this cell has no tool-routing content.]

**Source:** [theme file / KB article / Alex's gotcha note / verified date —
whatever grounds this fact. A cell without a source is a guess, not a fact.]

Related: [[RD-000]], [[RD-000]]

---

## Disambiguation fields (delete this section in the copy; it's guidance, not part of the cell)

Fill these in only when they apply — most cells will leave all three empty.

- **`discriminator`** — the ONE checkable fact that tells this cell apart from
  something that looks similar but isn't. Not "workspace + guest" (too broad
  to discriminate anything) but "workspace has an Agency relationship (parent
  account = agency) vs a plain team workspace with no agency link." State it
  as a fact you can check, not a vague description. If checking it needs a
  lookup rather than something already in account state, say where to check
  it — that's tool-routing content, same as the "Tool routing" field above.
- **`confused_with`** — list the RD-ID(s) of the lookalike cell(s). This is
  what lets recall load both sides of a lookalike pair together and resolve
  the discriminator explicitly, instead of grepping up one cell and silently
  assuming it's the right one.
- **`combine_with`** — list the RD-ID(s) that must ALSO be confirmed true for
  this cell's conclusion to hold. Use this instead of writing a compound
  "if X and Y" fact inside one cell — keep each fact atomic and independently
  gradable, and let `combine_with` express the dependency. If the listed
  cells aren't confirmed, treat this cell's conclusion as unconfirmed (an
  evidence gap), not as standalone truth.
