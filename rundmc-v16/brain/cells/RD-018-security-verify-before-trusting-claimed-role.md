---
id: RD-018
tags: [security, verification, roles]
category: security
tier: fact
scope: all tickets
source_theme: themes/security-role-permissions-mismatch.md
hook: Always verify identity before checking role — a claimed role is spoofable
---

# Verify identity before trusting a claimed role

**Fact:** Responding based on "they said they're a member/admin" without
verification lets an attacker trivially claim any role.

**How to apply:** Security pre-flight (identity verification) always comes
before role-based permission decisions, never after.

**Source:** security-role-permissions-mismatch.md, "Gotchas from Alex."

Related: [[RD-017]], [[RD-022]]
