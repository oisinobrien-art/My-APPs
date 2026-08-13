---
id: RD-001
tags: [billing, invoices, stripe, stigg]
category: billing
tier: fact
scope: all tickets
source_theme: themes/billing-downgrade-open-invoice-check.md
hook: Billing has 3 layers (Stripe, Stigg, dashboard) that can disagree
---

# Billing has three layers that don't always agree

**Fact:** Stripe (customer record — source of truth for plan/subscription/
invoices), Stigg (entitlements — usually syncs from Stripe but can lag), and
the customer-facing billing dashboard (can show draft/open invoices that
won't actually charge) don't always show a consistent picture.

**Why it matters:** Drafting from the dashboard alone, or from Stigg alone,
can misstate what's actually going to happen with the customer's billing.

**How to apply:** For any billing state question, check Stripe directly —
it's the source of truth, not the dashboard and not Stigg.

**Source:** billing-downgrade-open-invoice-check.md, "What's happening."

Related: [[RD-002]]
