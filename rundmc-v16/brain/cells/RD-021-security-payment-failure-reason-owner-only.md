---
id: RD-021
tags: [security, roles, billing, payment-failure]
category: security
tier: fact
scope: all tickets
source_theme: themes/security-role-permissions-mismatch.md
hook: Specific payment failure reason is owner-only, never shared with admin
---

# Payment failure reason is owner-only

**Fact:** Even though admins have billing access, the specific reason a
payment failed is not shared with them — owner only. If an admin asks why a
payment failed, redirect to the owner with `/OA`.

**Source:** security-role-permissions-mismatch.md, "Gotchas from Alex."

Related: [[RD-017]], [[RD-020]]
