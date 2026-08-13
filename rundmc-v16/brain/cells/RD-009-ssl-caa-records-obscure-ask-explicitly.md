---
id: RD-009
tags: [dns, ssl, caa]
category: bug-report
tier: fact
scope: all tickets
source_theme: themes/dns-ssl-not-provisioning.md
hook: CAA records silently block SSL — most customers don't know they have one, ask explicitly
---

# CAA records block SSL silently — ask explicitly

**Fact:** A CAA record restricts which certificate authorities can issue for
a domain. If present and it doesn't include Webflow's CA (Let's Encrypt /
Sectigo), SSL fails with no obvious signal to the customer. Most customers
don't know they have a CAA record at all.

**How to apply:** Ask explicitly whether the customer has any CAA records —
don't wait for them to volunteer it.

**Source:** dns-ssl-not-provisioning.md, "What to check" / "Gotchas from
Alex."

Related: [[RD-008]]
