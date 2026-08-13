---
id: RD-036
tags: [ecommerce, checkout, payments]
category: bug-report
tier: fact
scope: all tickets
source_theme: themes/ecommerce-checkout-failures.md
hook: Never promise to fix a card decline — Webflow can't override the payment provider
---

# Never promise to fix a card decline

**Fact:** Webflow can't talk to the customer's customer's bank or override a
payment provider's decision. Point them at the Stripe dashboard decline
reason instead of promising resolution.

**Source:** ecommerce-checkout-failures.md, "Gotchas from Alex."

Related: [[RD-033]]
