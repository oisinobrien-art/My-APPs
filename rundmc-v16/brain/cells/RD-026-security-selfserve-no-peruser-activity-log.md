---
id: RD-026
tags: [security, credentials, activity-log, self-serve]
category: security
tier: fact
scope: self-serve workspaces only (not Enterprise)
source_theme: themes/security-shared-credentials.md
hook: Self-serve workspaces have no per-user activity log — "who did what" can't be reconstructed
---

# Self-serve has no per-user activity log

**Fact:** Only Enterprise has full site activity logging. A self-serve
customer in a credential-sharing situation asking "who did what when" cannot
be answered — the data doesn't exist to reconstruct it.

**Why it matters:** Sets expectations correctly instead of implying an
investigation can recover something it can't.

**Source:** security-shared-credentials.md, "Gotchas from Alex."

Related: [[RD-025]]
