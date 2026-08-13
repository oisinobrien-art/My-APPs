---
id: RD-011
tags: [dns, ssl, propagation]
category: bug-report
tier: fact
scope: all tickets
source_theme: themes/dns-ssl-not-provisioning.md
hook: Check DNS propagation on BOTH root and www — customers often set one but not the other
discriminator: null
combine_with: []
---

# Check propagation on both root and www

**Fact:** Customers frequently set the A record on the root domain but forget
the CNAME on `www`, or vice versa. Checking only one can miss the actual
gap.

**Tool routing:** Use whatsmydns.net (or HotMyDNS) to check propagation for
both root and www, plus the TXT verification record if applicable.

**How to apply:** If SSL is stuck, verify propagation on both before
concluding it's fully propagated.

**Source:** dns-ssl-not-provisioning.md, "What to check" / "Gotchas from
Alex."

Related: [[RD-008]]
