---
id: RD-027
tags: [siteconfig, archive, deletion]
category: general-config
tier: fact
scope: all tickets
source_theme: themes/admin-archive-vs-delete-confusion.md
hook: Archive covers most "delete" requests — unpublishes, frees a slot, keeps data recoverable
discriminator: Customer's actual goal is stop billing / free a site slot / remove from public view — NOT genuine irreversible data removal.
confused_with: [RD-028]
combine_with: []
---

# Archive is the default — covers most "delete" requests

**Fact:** Archive unpublishes the site, frees the workspace's site slot, and
preserves the data (recoverable via unarchive). This is the self-serve
option and is almost always what a customer asking to "delete" actually
needs.

**Why it matters:** "Delete my site" is ambiguous between wanting archive
(the common case) and wanting genuine permanent deletion (RD-028) — the
wrong assumption either over-escalates a simple request or under-delivers on
a real compliance need.

**How to apply:** Default to explaining archive first. Only move to RD-028
if the customer's goal genuinely requires irreversible removal.

**Source:** admin-archive-vs-delete-confusion.md, "What's happening" /
"Gotchas from Alex."

Related: [[RD-028]], [[RD-030]]
