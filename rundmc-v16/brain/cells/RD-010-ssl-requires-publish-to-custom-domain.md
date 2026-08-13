---
id: RD-010
tags: [dns, ssl, publish]
category: bug-report
tier: fact
scope: all tickets
source_theme: themes/dns-ssl-not-provisioning.md
hook: SSL won't provision unless the site is published to the custom domain, not just staging
---

# SSL requires publishing to the custom domain

**Fact:** SSL won't provision for a site that's only published to staging.
The site has to be published to the actual custom domain for provisioning to
trigger.

**How to apply:** Check publish status/target before troubleshooting DNS or
CAA further.

**Source:** dns-ssl-not-provisioning.md, "What's happening" / "What to
check."

Related: [[RD-008]]
