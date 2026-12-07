// stop.mjs —— Stop 薄壳：读 transcript → src/stop 判定 → 输出 block
import fs from "node:fs"
import { decideStop } from "../src/stop.mjs"
let raw = ""
process.stdin.setEncoding("utf8")
process.stdin.on("data", (d) => { raw += d })
process.stdin.on("end", () => {
  try {
    if (process.env.ZCODE_HOOKSET_OFF === "1") process.exit(0)
    const ev = JSON.parse(raw || "{}")
    let text = ""
    const tp = ev.transcript_path ? String(ev.transcript_path) : ""
    if (tp && fs.existsSync(tp)) {
      for (const l of fs.readFileSync(tp, "utf8").split("\n").filter(Boolean).slice(-40)) {
        try {
          const j = JSON.parse(l)
          const m = j?.message || j
          if ((m?.role || j?.type) === "assistant") {
            const c = m?.content
            text += typeof c === "string" ? c : Array.isArray(c) ? c.map((b) => b?.text || "").join("") : ""
          }
        } catch { /* 跳过坏行 */ }
      }
    }
    const d = decideStop({ text, stopHookActive: ev.stop_hook_active === true })
    if (d) process.stdout.write(JSON.stringify(d) + "\n")
    process.exit(0)
  } catch { process.exit(0) }
})
