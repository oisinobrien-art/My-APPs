# Confidence thresholds by category

Consulted at step 5 of the loop. Starting values — adjust freely once real
runs show whether these are too strict or too loose; nothing here is final.

| Category | Tier | Minimum confidence | Notes |
|---|---|---|---|
| billing | fact | 9 | No advisory tier — billing statements are fact claims, never advice. |
| bandwidth | fact | 9 | Same reasoning — a bandwidth cause/figure is a factual claim. |
| refunds | fact | 9 | This gates the draft, not the promise — refunds are never promised regardless of confidence (see SKILL.md "Security pre-flight"). |
| security / account access | fact | 9 | |
| bug report / incident | fact | 8 | |
| general-config | fact | 8 | |
| design-advice | fact | 8 | This is the "is it actually a bug on our side" check. Always required at 8+ before any advisory content ships, regardless of the advisory-tier row below. |
| design-advice | advisory | 6 | Only reachable after the fact-tier row above has cleared. The advisory content itself (the actual suggestion) can ship at 6. |

## Adding a new category

Every category needs at least a `fact` row. Only add an `advisory` row for a
category where being imperfect is genuinely low-cost — i.e. a wrong suggestion
costs a follow-up message, not a refund dispute or a compliance problem. When
in doubt, don't add an advisory row; leave the category fact-only at a high
threshold.
