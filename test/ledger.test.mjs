import { mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { recentBatches } from "../src/ledger.mjs"
export function run(ok) {
  const d = mkdtempSync(join(tmpdir(), "ratchet-lg-"))
  const f = join(d, "ledger.jsonl")
  writeFileSync(f, [
    JSON.stringify({ at: "2026-12-06T22:14:00Z", batch: 5, items: 5, bytes: 410, sha256: "a1b2c3d4e5f6" }),
    JSON.stringify({ at: "2026-12-07T09:02:00Z", batch: 6, items: 12, bytes: 1402, sha256: "0011aabbccdd" }),
  ].join("\n") + "\n")
  const r = recentBatches(f)
  ok("读到 2 批", r.batches.length === 2, r.batches)
  ok("推出下一批编号", r.next === 7, r.next)
  ok("含编号与件数", r.text.includes("#5") && r.text.includes("12 件"))
  ok("缺文件返回空", recentBatches("/nope.jsonl").source === "none")
  ok("空文件返回空", (() => { const e = join(d, "e.jsonl"); writeFileSync(e, ""); return recentBatches(e).source === "none" })())
}
