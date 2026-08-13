---
id: RD-012
tags: [dns, ssl, provisioning]
category: bug-report
tier: fact
scope: all tickets
source_theme: themes/dns-ssl-not-provisioning.md
hook: If DNS/CAA/publish all check out and SSL still fails, un-check/re-check the domain to retrigger
---

# Retrigger provisioning by un-checking and re-checking the domain

**Fact:** If DNS records, CAA, and publish status all check out and SSL is
still not provisioning, un-checking then re-checking the custom domain in
Webflow's site settings re-triggers the provisioning attempt.

**How to apply:** Use this only after ruling out RD-008/009/010/011 — it's
the last step before escalating, not the first thing to try.

**Source:** dns-ssl-not-provisioning.md, "What to do," step 5.

Related: [[RD-008]]
