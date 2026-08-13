---
id: RD-029
tags: [siteconfig, deletion, security, roles]
category: security
tier: fact
scope: all tickets
source_theme: themes/siteconfig-permanent-deletion-request.md
hook: Only the workspace owner can request permanent deletion or workspace archiving
combine_with: []
---

# Only the owner can request destructive actions

**Fact:** Admins and members cannot request permanent deletion or workspace
archiving. If the requester isn't the owner, get the owner to confirm in the
ticket (use `/OA` if needed) before proceeding.

**Why it matters:** This is a precondition for RD-028, not a standalone
green light — owner confirmation and written consent are two separate checks
that both need to pass.

**Source:** siteconfig-permanent-deletion-request.md, "What to check" /
"What to do."

Related: [[RD-017]], [[RD-028]]
