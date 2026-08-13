---
id: RD-019
tags: [security, roles, billing, refunds]
category: security
tier: fact
scope: all tickets
source_theme: themes/security-role-permissions-mismatch.md
hook: Admin + refund request → help directly, admins can request refunds
discriminator: The request is a refund (or invoice/transfer/upgrade-downgrade/seat action) — not a plan cancellation or site deletion.
confused_with: [RD-020]
combine_with: []
---

# Admin requesting a refund — help directly

**Fact:** A workspace admin can request refunds, invoice changes, site
transfers, plan upgrades/downgrades, and seat management. Proceed normally
for these.

**Why it matters:** This looks identical to RD-020 on the surface (an admin
asking for a billing-adjacent action) but has the opposite outcome —
confirm which kind of request it actually is before deciding whether to
help directly or redirect.

**Source:** security-role-permissions-mismatch.md, role table + "Specific
role-based scenarios."

Related: [[RD-017]], [[RD-020]]
