# Changelog

## 0.3.0

- Repo layout aligned with `agent-event-hooks`: root docs + `docs/`, `test/probes/`, `tools/`, CI.
- Hooks split into thin I/O shells (`hooks/*.mjs`) and testable core (`src/*.mjs`).
- Added `desensitize` skill with `scan.mjs` (seven rule families, exit code for CI).
- Added `opensource` skill with layout linter.
- Removed the panel view experiment: `main` + `contributes.views` never activated on 4.x
  because declarations for plugins carrying `main` are filtered before reaching the extension host.

## 0.2.0

- Added `desensitize` skill.
- `rule.md` absorbs the authorization-ask handling and the batch routine.

## 0.1.0

- First cut: `UserPromptSubmit` frame injection, `SessionStart` marker, `Stop` authorization block.
