---
id: RD-020
tags: [security, roles, billing]
category: security
tier: fact
scope: all tickets
source_theme: themes/security-role-permissions-mismatch.md
hook: Admin + plan cancellation or site deletion → redirect to owner via /OA, do not action
discriminator: The request is a plan cancellation or site deletion (or asks for a specific payment-failure reason) — not a refund or other non-destructive billing action.
confused_with: [RD-019]
combine_with: []
---

# Admin requesting cancellation or deletion — redirect, don't action

**Fact:** Admins cannot cancel plans or delete sites, and cannot be told a
specific payment-failure reason — owner only. Use the `/OA` (Owner Access)
macro to redirect to the workspace owner.

**Why it matters:** This is the single most common admin-confusion point —
an admin's billing access does not extend to destructive actions or payment
failure detail, even though it covers refunds (RD-019).

**Source:** security-role-permissions-mismatch.md, "Gotchas from Alex" +
role table.

Related: [[RD-017]], [[RD-019]]
