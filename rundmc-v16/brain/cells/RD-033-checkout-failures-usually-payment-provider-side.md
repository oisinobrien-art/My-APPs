---
id: RD-033
tags: [ecommerce, checkout, payments, stripe]
category: bug-report
tier: fact
scope: all tickets
source_theme: themes/ecommerce-checkout-failures.md
hook: Most checkout failures are payment-provider-side (Stripe/PayPal), not Webflow
---

# Checkout failures are usually payment-provider-side

**Fact:** Webflow constructs the order; Stripe/PayPal handles authentication
and charging. Most "checkout is broken" tickets turn out to be the payment
provider declining the payment (card decline, 3DS failure, expired card,
fraud flag), not a Webflow issue.

**Why it matters:** Webflow can't override a payment provider's decline
decision — don't promise a fix for something that isn't Webflow's to fix.

**Source:** ecommerce-checkout-failures.md, "What's happening" / "What to
do."

Related: [[RD-034]], [[RD-036]]
