<!--
WORKED EXAMPLE — illustrative only. Not indexed in INDEX.md.

The content of these two cells is a HYPOTHETICAL placeholder, not verified
Webflow policy — it exists to show the discriminator/confused_with mechanism
using the agency-guest vs in-house-guest example from the design discussion,
not to assert real rules about either. Replace the actual facts during
migration; keep the structure.
-->

## Cell A

---
id: RD-101
tags: [workspace, guest, agency]
category: general-config
tier: fact
scope: all tickets
source_theme: null
hook: Agency-managed workspace guest — check parent account before assuming in-house rules
discriminator: Workspace's parent account is an Agency account (Sites/Workspace shows an agency relationship), not a plain team workspace.
confused_with: [RD-102]
combine_with: []
---

# Agency guest

**Fact:** [placeholder — the actual rule for how an agency-added guest's
access/billing/permissions differ from an in-house guest goes here, verified
against the real KB during migration.]

**Why it matters:** Applying the in-house-guest rule to an agency guest (or
vice versa) gives the customer the wrong answer about what they can do or who
is billed for what.

**How to apply:** Check the discriminator above before applying this cell's
fact. Do not infer agency-vs-in-house from the word "guest" alone.

**Source:** [to be filled in during migration — real KB/theme reference.]

---

## Cell B

---
id: RD-102
tags: [workspace, guest, in-house]
category: general-config
tier: fact
scope: all tickets
source_theme: null
hook: In-house team workspace guest — plain team workspace, no agency relationship
discriminator: Workspace has no agency parent account — it's a standard team workspace.
confused_with: [RD-101]
combine_with: []
---

# In-house team (IHT) guest

**Fact:** [placeholder — the actual rule for an in-house-added guest goes
here, verified against the real KB during migration.]

**Why it matters:** Same as RD-101 — same-looking ticket, different account
structure, different correct answer.

**How to apply:** Check the discriminator above before applying this cell's
fact.

**Source:** [to be filled in during migration.]

---

## What this demonstrates

A ticket that mentions "workspace guest" greps to both RD-101 and RD-102 via
the shared `guest`/`workspace` tags. Because each lists the other in
`confused_with`, step 3 (Recall) knows not to pick either silently — it reads
both discriminators, checks the one fact each names against this ticket's
account state, and applies only the cell whose discriminator is actually
true. If account state doesn't already show the agency relationship, that
becomes a step 4 targeted pull (or a tool-routing note added to whichever
cell needs it), not a guess.
