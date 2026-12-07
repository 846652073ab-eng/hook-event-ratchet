import { mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"
export function run(ok) {
  const scan = fileURLToPath(new URL("../src/scan.mjs", import.meta.url))
  const d = mkdtempSync(join(tmpdir(), "ratchet-scan-"))
  writeFileSync(join(d, "clean.md"), "普通文档，没有敏感信息\n")
  let r = spawnSync(process.execPath, [scan, d], { encoding: "utf8" })
  ok("干净目录 exit 0", r.status === 0, r.stdout.trim())
  writeFileSync(join(d, "dirty.md"), "路径 /home/someone/project 和 key sk-abcdef1234567890\n") // scan:ignore 这是刻意构造的脏样本
  r = spawnSync(process.execPath, [scan, d], { encoding: "utf8" })
  ok("脏目录 exit 1", r.status === 1)
  ok("报出本机路径", /本机路径/.test(r.stdout), r.stdout.split("\n")[0])
  ok("报出凭据", /凭据/.test(r.stdout))
  ok("--json 可解析", (() => { const j = spawnSync(process.execPath, [scan, d, "--json"], { encoding: "utf8" }); try { return JSON.parse(j.stdout).total >= 2 } catch { return false } })())
}
