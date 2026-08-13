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
