---
id: RD-016
tags: [cms, csv-import, reference-fields, slugs]
category: general-config
tier: fact
scope: all tickets
source_theme: themes/cms-csv-import-reference-field-mismatch.md
hook: Renamed CMS items keep their original slug — customer doesn't realize name and slug diverged
---

# Renamed items keep their original slug

**Fact:** If an item was renamed after creation, its slug usually stays at
the original name's slugified form. The customer sees the new name and
doesn't realize the slug is still the old one — a common cause of "but the
name matches" confusion.

**Source:** cms-csv-import-reference-field-mismatch.md, "Gotchas from Alex."

Related: [[RD-013]]
