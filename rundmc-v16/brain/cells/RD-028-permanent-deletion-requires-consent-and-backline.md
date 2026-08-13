---
id: RD-028
tags: [siteconfig, deletion, security]
category: security
tier: fact
scope: all tickets
source_theme: themes/siteconfig-permanent-deletion-request.md
hook: Permanent deletion needs explicit written owner consent + backline escalation — never self-serve
discriminator: Customer explicitly needs irreversible data erasure (e.g. GDPR, regulatory) — not just billing or visibility concerns.
confused_with: [RD-027]
combine_with: [RD-029]
---

# Permanent deletion requires consent and backline escalation

**Fact:** Not customer self-serve. Requires explicit written owner consent
in the ticket (e.g. "I confirm I want [site/workspace] permanently deleted, I
understand this is irreversible") and backline escalation. Irreversible —
cannot be recovered afterward.

**Why it matters:** This is the genuine-need side of the RD-027 pair — never
escalate to this without confirming the customer actually needs irreversible
removal, and never skip the written-consent step once they do.

**Combine with:** Only the workspace owner can make this request (RD-029) —
without owner confirmation this fact doesn't clear to action.

**Source:** siteconfig-permanent-deletion-request.md, "What's happening" /
"What to do" / "Gotchas from Alex."

Related: [[RD-027]], [[RD-029]], [[RD-031]]
