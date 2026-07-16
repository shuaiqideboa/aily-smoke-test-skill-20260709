# Aily Skill automatic sync and evaluation

This repository keeps the Skill source in `aily-smoke-test-v2/` and provides a
repeatable control loop for Aily agent `agent_4kjmy76f2qymek1`.

## Commands

```bash
npm run sync
npm run eval
npm run verify
```

- `sync` packages only the Skill directory, uploads a new backend-managed
  version to SkillHub, and upgrades the target agent binding when necessary.
- `eval` calls the restricted Miaoda OpenAPI endpoint and applies exact-output
  scoring to every case in `automation.config.json`.
- `verify` runs sync and evaluation as one command.

The evaluator reads the API key from `MIAODA_API_KEY`, or from the macOS
Keychain item configured in `automation.config.json`. No secret is stored in
Git. A new private Skill needs to be added to the target agent once in Aily
Builder; all later package updates are automated.
