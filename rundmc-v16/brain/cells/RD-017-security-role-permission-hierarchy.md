---
id: RD-017
tags: [security, roles, permissions, workspace]
category: security
tier: fact
scope: all tickets
source_theme: themes/security-role-permissions-mismatch.md
hook: Owner > Admin (billing, non-destructive) > Member/Reviewer/Guest (technical help only)
---

# Workspace role permission hierarchy

**Fact:** Owner — full access, including destructive actions, billing, plan
cancellation, account deletion, workspace archiving; one per workspace.
Admin — billing-related non-destructive actions (refunds, invoices,
transfers, upgrades/downgrades, seat management); cannot cancel plans or
delete sites; multiple per workspace, each needs a paid seat. Member,
Reviewer, and Guest (freelancer/agency) — technical help only, no billing
actions, all at the same permission level.

**Why it matters:** Support's level of help follows the requester's actual
role, even once verified — you can't action a request outside their
permission level, you redirect to the right person instead.

**Source:** security-role-permissions-mismatch.md, "What's happening."

Related: [[RD-018]], [[RD-019]], [[RD-020]], [[RD-021]]
