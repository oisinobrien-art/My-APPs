---
id: RD-030
tags: [siteconfig, archive, free-plan, billing]
category: general-config
tier: fact
scope: free-plan workspaces
source_theme: themes/admin-archive-vs-delete-confusion.md
hook: Free plan capped at 2 unhosted sites — a common hidden reason for "delete" requests
---

# Free-plan 2-unhosted-site limit drives many "delete" requests

**Fact:** Free-plan workspaces are limited to 2 unhosted sites. Adding a paid
site plan frees a site from that count (it becomes "hosted," no per-workspace
limit). Hitting this limit is a common hidden reason customers ask to
"delete" a site.

**How to apply:** If the workspace is on free plan, surface this — the
customer may just need to archive an unused site or add a plan, not delete
anything.

**Source:** admin-archive-vs-delete-confusion.md, "What's happening" /
"Gotchas from Alex."

Related: [[RD-027]]
