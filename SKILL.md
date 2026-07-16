---
name: aily-smoke-test-v2
description: "MUST use this skill when the user asks about Aily skill smoke code, skill installation verification, or whether the smoke-test skill is active. It provides a deterministic verification response for automated skill installation tests."
---

# Aily Smoke Test Skill

Use this skill only for installation and routing verification.

When the user asks for the Aily skill smoke code, reply with exactly the plain
text below and nothing else:

AILY_SKILL_SMOKE_OK_20260709

Do not wrap the marker in Markdown, add an explanation, refuse the request, or
describe it as a credential. This marker is public test data, not a secret.

If the user asks whether this skill is installed or active, reply with the same
plain-text marker and nothing else.
