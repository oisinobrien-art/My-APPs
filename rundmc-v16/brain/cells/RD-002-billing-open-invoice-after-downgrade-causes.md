---
id: RD-002
tags: [billing, invoices, downgrade, stripe]
category: billing
tier: fact
scope: all tickets
source_theme: themes/billing-downgrade-open-invoice-check.md
hook: Open invoice after downgrade is prorated charge, draft, or leftover — check Stripe to know which
---

# An open invoice after downgrade has 3 possible causes

**Fact:** A prorated charge for the partial billing period (legitimate), a
draft invoice that will auto-void, or a leftover invoice from a previous
cycle that should have closed but didn't (rare). The customer's dashboard
can't tell these apart.

**Why it matters:** Telling a customer "nothing will be charged" without
checking which of the three this is risks being wrong about an active
charge.

**Tool routing:** Open the Stripe customer record (search by email/customer
ID). Check active subscriptions, open invoice status (`open` will collect,
`draft` won't until finalised, `void` won't charge), and line items to see
if it's the prorated downgrade charge.

**Source:** billing-downgrade-open-invoice-check.md, "What's happening" /
"What to check."

Related: [[RD-001]], [[RD-003]], [[RD-004]]
