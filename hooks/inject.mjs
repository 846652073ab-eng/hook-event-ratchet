// inject.mjs —— UserPromptSubmit 薄壳：stdin JSON → 组装 → stdout
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { buildInjection } from "../src/frame.mjs"

const LEDGER = process.env.ZCODE_HOOKSET_LEDGER || path.join(os.homedir(), ".zcode", "ledger.jsonl")
let raw = ""
process.stdin.setEncoding("utf8")
process.stdin.on("data", (d) => { raw += d })
process.stdin.on("end", () => {
  try {
    if (process.env.ZCODE_HOOKSET_OFF === "1") process.exit(0)
    let ev = {}
    try { ev = JSON.parse(raw || "{}") } catch { ev = {} }
    const prompt = String(ev.prompt || "")
    if (prompt.includes("## 工作口径")) process.exit(0) // 已注入过
    const { text } = buildInjection({ prompt, ledgerFile: LEDGER })
    if (text.trim()) process.stdout.write(text + "\n")
    process.exit(0)
  } catch { process.exit(0) }
})
