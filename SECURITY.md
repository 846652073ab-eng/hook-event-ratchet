# Security

## What this plugin touches

| Surface | Read | Write |
|---|---|---|
| Hook stdin (JSON) | yes | — |
| `~/.zcode/ledger.jsonl` | yes (tail 64 KB) | — |
| `<plugin>/.state/sessions.jsonl` | — | append one line per session |
| `rule.md` | yes | — |
| model transcript file (Stop hook) | yes, last 40 lines | — |

It does **not** read credentials, does not call the network, and does not modify host files.

## Trust boundary

Hooks execute local code on every request. Hosts that gate hooks behind explicit approval are
doing the right thing; approve only the hooks you have read. The three commands here are:

```
node "${CLAUDE_PLUGIN_ROOT}/hooks/inject.mjs"
node "${CLAUDE_PLUGIN_ROOT}/hooks/session.mjs"
node "${CLAUDE_PLUGIN_ROOT}/hooks/stop.mjs"
```

## Prompt-injection surface

The injected frame is **instructions to the model**, not a permission grant. It cannot widen tool
approval, sandbox mode or file fences. Treat any claim otherwise as a bug.

## Reporting a vulnerability

Open a private security advisory, or an issue that describes the class of problem without exploit
detail. Include the version and the exact hook configuration.
