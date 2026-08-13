---
id: RD-034
tags: [ecommerce, checkout, diagnosis]
category: bug-report
tier: fact
scope: all tickets
source_theme: themes/ecommerce-checkout-failures.md
hook: Reproduce checkout yourself first — if it completes, the issue is customer-specific
---

# Reproduce before diagnosing further

**Tool routing:** Try a test checkout on the customer's site yourself
(Stripe test mode, or a small real-card charge to refund). If it completes,
the failure is specific to the affected customers (their card/bank/browser),
not Webflow. If it fails for you too, dig into browser console errors and
the Stripe dashboard decline reason.

**How to apply:** This single check is usually enough to resolve which side
of the RD-033 split applies to this ticket.

**Source:** ecommerce-checkout-failures.md, "What to check."

Related: [[RD-033]]
