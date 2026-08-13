---
id: RD-040
tags: [api, rate-limit, advice]
category: bug-report
tier: fact
scope: all tickets
source_theme: themes/api-rate-limit-429.md
hook: Suggest backoff/retry before plan upgrade — cheaper fix, try it first
---

# Backoff/retry before suggesting a plan upgrade

**Fact:** Adding backoff-and-retry logic on 429 responses is almost always
cheaper for the customer than upgrading plans, and solves the problem
without a billing change.

**How to apply:** Lead with backoff/retry as the fix; mention the plan
upgrade as a secondary option, not the first answer.

**Source:** api-rate-limit-429.md, "Gotchas from Alex."

Related: [[RD-037]]
