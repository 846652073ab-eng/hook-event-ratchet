# Contributing

## Setup

```sh
git clone <repo> && cd hook-event-ratchet
npm test          # 32 assertions, no dependencies
npm run scan      # desensitize scan, must be 0 hits
npm run lint      # layout check
```

No build step, no dependencies. Node 20+.

## Structure

| Path | Rule |
|---|---|
| `src/` | pure functions, must be unit-testable without a host |
| `hooks/` | thin I/O shells only: read stdin, call `src/`, write stdout |
| `test/` | one `*.test.mjs` per module; `test/run.mjs` aggregates |
| `skills/` | `SKILL.md` per skill, `scripts/` for anything executable |
| `docs/` | design and limits, not marketing |

## Rules

1. **No host-specific paths** in committed files. `npm run scan` must stay at 0.
2. **Hooks stay thin.** Logic belongs in `src/`, so it can be tested without ZCode.
3. **Every behavior change gets an assertion** in `test/`. A fix without a test is a rumor.
4. **Bump the version** in `package.json`, `.zcode-plugin/plugin.json` and `marketplace.json` together.
5. **CHANGELOG entry** for anything users can notice.

## Reporting

Open an issue with: what you ran, what you expected, what happened, and the `node --version`.
Never paste real tokens — redact to `sk-…` before posting.
