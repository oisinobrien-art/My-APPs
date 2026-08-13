---
id: RD-003
tags: [billing, invoices, refunds]
category: billing
tier: fact
scope: all tickets
source_theme: themes/billing-downgrade-open-invoice-check.md
hook: Invoice with a paid line item already charged — refund path, not void
---

# A paid line item means route to refund, not void

**Fact:** If an open invoice has a `paid` line item anywhere in its history,
it's already been charged. That's a refund question, not an invoice-void
question — different procedure.

**Why it matters:** Voiding an already-paid invoice doesn't undo the charge;
treating it as a void case instead of a refund case sends the ticket down
the wrong procedure.

**Source:** billing-downgrade-open-invoice-check.md, "Gotchas from Alex."

Related: [[RD-002]]
