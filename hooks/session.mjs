// session.mjs —— SessionStart：记一行会话标记
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
const HERE = path.dirname(fileURLToPath(import.meta.url))
const STATE = path.join(HERE, "..", ".state")
let raw = ""
process.stdin.setEncoding("utf8")
process.stdin.on("data", (d) => { raw += d })
process.stdin.on("end", () => {
  try {
    const ev = JSON.parse(raw || "{}")
    fs.mkdirSync(STATE, { recursive: true })
    fs.appendFileSync(path.join(STATE, "sessions.jsonl"),
      JSON.stringify({ at: new Date().toISOString(), id: ev.session_id || null, cwd: ev.cwd || null }) + "\n")
  } catch { /* 不影响主流程 */ }
  process.exit(0)
})
