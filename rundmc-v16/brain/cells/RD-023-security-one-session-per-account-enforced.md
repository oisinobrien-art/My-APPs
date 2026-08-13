---
id: RD-023
tags: [security, credentials, sessions]
category: security
tier: fact
scope: all tickets
source_theme: themes/security-shared-credentials.md
hook: Only one active browser session per account — second login logs the first out
---

# Only one active session per account, enforced by Webflow

**Fact:** If person A is logged in and person B logs into the same account
from a different browser or location, A gets automatically logged out. This
is Webflow's design, not a bug.

**Why it matters:** Explains "why do I get logged out when my colleague logs
in" tickets directly, and is also a tell for credential sharing.

**Source:** security-shared-credentials.md, "What's happening" / "Gotchas
from Alex."

Related: [[RD-024]]
