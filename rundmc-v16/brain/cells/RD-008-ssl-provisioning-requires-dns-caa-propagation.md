---
id: RD-008
tags: [dns, ssl, hosting]
category: bug-report
tier: fact
scope: all tickets
source_theme: themes/dns-ssl-not-provisioning.md
hook: SSL needs correct DNS records, permissive CAA records, and completed propagation
---

# SSL provisioning depends on three things

**Fact:** Correct A/CNAME DNS records pointing to Webflow, CAA records (if
present) that permit the certificate authority Webflow uses, and DNS
propagation having completed (minutes to hours, occasionally up to 48h).
Any one of these being wrong blocks provisioning.

**Why it matters:** These are independent candidate causes — check all
three rather than stopping at the first plausible one.

**Source:** dns-ssl-not-provisioning.md, "What's happening."

Related: [[RD-009]], [[RD-010]], [[RD-011]], [[RD-005]]
