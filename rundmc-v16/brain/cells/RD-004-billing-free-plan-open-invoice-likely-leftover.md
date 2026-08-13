---
id: RD-004
tags: [billing, invoices, free-plan]
category: billing
tier: fact
scope: all tickets
source_theme: themes/billing-downgrade-open-invoice-check.md
hook: Free/Starter plan + open invoice = likely leftover, should be voided
---

# Free-plan customer with an open invoice is likely a leftover invoice

**Fact:** If the customer is on a free or Starter plan but sees an open
invoice, that's a strong signal it's a leftover invoice from a prior cycle
that should have closed, not a legitimate current charge.

**Why it matters:** Narrows the diagnosis fast without a Stripe deep-dive —
still verify in Stripe, but this raises confidence toward "void this."

**Source:** billing-downgrade-open-invoice-check.md, "Gotchas from Alex."

Related: [[RD-002]]
