---
id: RD-037
tags: [api, rate-limit, plan]
category: bug-report
tier: fact
scope: all tickets
source_theme: themes/api-rate-limit-429.md
hook: Data API rate limit — Starter 16/min, CMS/Ecommerce/Business 120/min
---

# Data API rate limits by plan

**Fact:** Starter plan: 16 requests/minute. CMS, Ecommerce, and Business
plans: 120 requests/minute (a 7.5x increase).

**How to apply:** Check the site's plan before diagnosing further — this
alone often explains a 429.

**Source:** api-rate-limit-429.md, "What's happening."

Related: [[RD-038]], [[RD-039]], [[RD-040]]
