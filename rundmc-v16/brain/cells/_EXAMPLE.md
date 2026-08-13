<!--
WORKED EXAMPLE — illustrative only. Not indexed in INDEX.md, not a claim that
this is the final wording for a real cell. Shows what step 8 of the loop
should produce when a theme's "Gotchas" section gets migrated into a cell.
Source theme (bundled locally with the V9 skill package, structurally the
same format V13/V16 themes use): admin-archive-vs-delete-confusion.md.
-->
---
id: RD-000
tags: [sites, archive, deletion, workspace-limits]
category: general-config
tier: fact
scope: all tickets
source_theme: themes/admin-archive-vs-delete-confusion.md
hook: Customers can't self-serve permanent site deletion — only archive
---

# Archive is the only self-serve option, not delete

**Fact:** Webflow customers cannot self-serve permanent site deletion. The
customer-facing UI only offers archive: unpublishes the site, frees the
workspace's site slot, and preserves site data (fully recoverable via
unarchive). Permanent deletion is a backline action requiring owner consent
and explicit escalation.

**Why it matters:** Drafting "you can delete your site" or walking a customer
through a deletion flow that doesn't exist creates confusion and a second
ticket. Most customers asking to "delete" actually want to stop being billed
or free up a site slot, both of which archive solves.

**How to apply:** Before drafting, confirm the customer's actual goal (stop
billing / free a slot / remove from public view / actual GDPR-grade data
removal). Only the last one needs the permanent-deletion escalation path; the
rest are solved by archive.

**Tool routing (if any):** none — this is resolvable from the ticket text and
this cell alone.

**Source:** admin-archive-vs-delete-confusion.md, "Gotchas from Alex" section.

Related: [[RD-000]] (would link to a sibling cell on the free-plan
2-unhosted-site limit and one on the permanent-deletion escalation procedure,
once those are also migrated).
