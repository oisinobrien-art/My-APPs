---
id: RD-013
tags: [cms, csv-import, reference-fields]
category: general-config
tier: fact
scope: all tickets
source_theme: themes/cms-csv-import-reference-field-mismatch.md
hook: CSV reference fields match by slug, not display name — special characters break the match silently
---

# CSV reference fields match by slug, not display name

**Fact:** Webflow matches CSV reference-field values against the referenced
item's slug, not its display name. Special characters, accents, or
auto-cleaning (e.g. "Café Nord" → `cafe-nord`) mean the slug can differ from
the name in ways the customer didn't notice.

**Why it matters:** The import error is generic — the customer will think
the field is broken, not that it's a formatting mismatch.

**How to apply:** Tell the customer reference-field CSV values must be the
exact slug, not the display name.

**Source:** cms-csv-import-reference-field-mismatch.md, "What's happening."

Related: [[RD-014]], [[RD-015]], [[RD-016]]
