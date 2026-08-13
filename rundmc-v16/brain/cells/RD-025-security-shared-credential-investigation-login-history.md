---
id: RD-025
tags: [security, credentials, investigation]
category: security
tier: fact
scope: all tickets
source_theme: themes/security-shared-credentials.md
hook: Investigate shared-credential disputes via OpenSearch/Datadog login session history
---

# Investigating credential sharing

**Tool routing:** Check login session history in OpenSearch (transitioning
to Datadog) — multiple countries/IPs on one account is the tell.

**How to apply:** Use this when a destructive action is disputed and shared
credentials are suspected (multiple sign-off names in the ticket thread,
"my team" mentioned with no workspace members set up).

**Source:** security-shared-credentials.md, "What's happening" / "What to
check."

Related: [[RD-024]], [[RD-026]]
