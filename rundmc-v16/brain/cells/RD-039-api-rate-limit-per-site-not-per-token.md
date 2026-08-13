---
id: RD-039
tags: [api, rate-limit, parallel-requests]
category: bug-report
tier: fact
scope: all tickets
source_theme: themes/api-rate-limit-429.md
hook: Rate limit is per-site, not per-token — parallel processes share the same budget
---

# Rate limit is per-site, not per-token

**Fact:** Parallel processes or workers hitting the same site all share one
rate-limit budget. A customer running multiple parallel jobs can blow
through the limit without realizing it, even if each job individually looks
under the limit.

**How to apply:** If a customer insists they're under the limit, ask them to
check for a parallel process hitting the same site.

**Source:** api-rate-limit-429.md, "What to check" / "Gotchas from Alex."

Related: [[RD-037]]
