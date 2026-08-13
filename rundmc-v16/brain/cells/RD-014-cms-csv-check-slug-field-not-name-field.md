---
id: RD-014
tags: [cms, csv-import, reference-fields]
category: general-config
tier: fact
scope: all tickets
source_theme: themes/cms-csv-import-reference-field-mismatch.md
hook: To diagnose a CSV reference mismatch, compare the item's slug field (not name) to the CSV column
---

# Diagnosing a reference-field mismatch

**Tool routing:** Open the referenced collection (Designer or snapshot),
look at the slug field — not the name field — for an affected item, and
compare it exactly to the customer's CSV column value. Any divergence is the
cause.

**How to apply:** If they have many special-character items, suggest
exporting the referenced collection first to get a clean slug list to copy
from.

**Source:** cms-csv-import-reference-field-mismatch.md, "What to check" /
"What to do."

Related: [[RD-013]]
