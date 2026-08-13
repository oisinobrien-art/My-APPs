---
id: RD-005
tags: [dns, domain, hosting]
category: general-config
tier: fact
scope: all tickets
source_theme: themes/dns-webflow-is-not-a-dns-host.md
hook: Webflow is not a DNS host — only does domain verification + SSL provisioning
---

# Webflow is not a DNS host

**Fact:** Webflow only does two domain-related things: verification (TXT
records) and SSL provisioning (CAA records). The customer's DNS continues to
live at their existing registrar/DNS host (GoDaddy, Cloudflare, Namecheap,
etc.) — Webflow never hosts it.

**Why it matters:** "Can I host my DNS with Webflow" tickets get a wrong or
evasive answer if this isn't stated plainly up front.

**How to apply:** State this directly, then confirm the customer's actual
goal — "use this domain with my Webflow site" is a different ask from "move
my DNS to Webflow."

**Source:** dns-webflow-is-not-a-dns-host.md, "What's happening."

Related: [[RD-006]], [[RD-008]]
