#!/usr/bin/env node
// release.mjs —— 发布前一条龙：测试 → 脱敏 → 布局 → 版本三处一致
import { readFileSync, existsSync } from "node:fs"
import { spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import { dirname, join } from "node:path"

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..")
const run = (args) => spawnSync(process.execPath, args, { cwd: ROOT, encoding: "utf8" })
const ok = (n, c, x = "") => { c ? pass++ : fail++; console.log((c ? "  PASS " : "  FAIL ") + n + (x ? "  -> " + x : "")) }
let pass = 0, fail = 0

console.log("\n[1] 测试")
const t = run(["test/run.mjs"])
ok("npm test", t.status === 0, (t.stdout.match(/total=\d+ pass=\d+ fail=\d+/) || [""])[0])

console.log("\n[2] 脱敏")
const s = run(["src/scan.mjs", "."])
ok("0 命中", s.status === 0, (s.stdout.match(/共 \d+ 处/) || [""])[0])

console.log("\n[3] 开源布局")
const l = run(["skills/opensource/scripts/lint.mjs", "."])
ok("lint 通过", l.status === 0, (l.stdout.match(/pass=\d+ fail=\d+/) || [""])[0])

console.log("\n[4] 版本三处一致")
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"))
const pj = join(ROOT, ".zcode-plugin", "plugin.json")
const mj = join(ROOT, "marketplace.json")
const man = existsSync(pj) ? JSON.parse(readFileSync(pj, "utf8")) : {}
const mkt = existsSync(mj) ? JSON.parse(readFileSync(mj, "utf8")) : { plugins: [] }
const entry = (mkt.plugins || []).find((p) => p.name === man.name) || {}
ok("package.json", !!pkg.version, pkg.version)
ok("plugin.json 与 package 一致", man.version === pkg.version, man.version + " vs " + pkg.version)
ok("marketplace 与 plugin 一致", entry.version === man.version, entry.version + " vs " + man.version)

console.log("\n" + "-".repeat(40))
console.log(`pass=${pass} fail=${fail}`)
if (fail) process.exit(1)
console.log("可以发版：" + pkg.version)
