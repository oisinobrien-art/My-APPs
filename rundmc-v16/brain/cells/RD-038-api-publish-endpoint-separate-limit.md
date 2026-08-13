---
id: RD-038
tags: [api, rate-limit, publish]
category: bug-report
tier: fact
scope: all tickets
source_theme: themes/api-rate-limit-429.md
hook: Publish endpoint has its own limit — 1 publish/minute/site regardless of plan
---

# Publish endpoint has a separate 1/minute limit

**Fact:** Independent of the general rate limit, the publish endpoint is
capped at 1 publish per minute per site, on every plan. Customers who think
publish is free hit this often.

**How to apply:** If the customer is hitting the publish endpoint
specifically, the fix is batching changes and publishing once per minute,
not raising the general rate limit.

**Source:** api-rate-limit-429.md, "What's happening" / "Gotchas from Alex."

Related: [[RD-037]]
