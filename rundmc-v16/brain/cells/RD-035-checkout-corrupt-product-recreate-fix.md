---
id: RD-035
tags: [ecommerce, checkout, corrupt-product]
category: bug-report
tier: fact
scope: all tickets
source_theme: themes/ecommerce-checkout-failures.md
hook: One product always fails checkout while others work — corrupt product, recreate it
---

# Corrupt products: telltale is one product, not all

**Fact:** A rare but real edge case — a product created in an inconsistent
state (e.g. via partial API migration) breaks checkout for that product
specifically. Telltale: one specific product always fails, others work
fine.

**How to apply:** Recreate or duplicate the product fresh; if the new copy
checks out fine, delete the corrupt original.

**Source:** ecommerce-checkout-failures.md, "What to check" / "What to do" /
"Gotchas from Alex."

Related: [[RD-033]]
