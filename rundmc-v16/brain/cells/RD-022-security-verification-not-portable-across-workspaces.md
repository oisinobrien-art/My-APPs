---
id: RD-022
tags: [security, verification, workspace]
category: security
tier: fact
scope: all tickets
source_theme: themes/security-role-permissions-mismatch.md
hook: Verification doesn't carry over to a different workspace mid-ticket
---

# Verification doesn't carry over across workspaces

**Fact:** If a verified customer pivots mid-ticket to ask about a different
workspace they're not a member of, treat the new request as unverified for
that workspace — don't extend the earlier verification.

**Tool routing:** Use `/portal.contact` to route the actual owner of the
other workspace to support instead of actioning the pivot.

**Source:** security-role-permissions-mismatch.md, "Gotchas from Alex."

Related: [[RD-018]]
