#!/usr/bin/env node
// lint.mjs —— 开源布局检查：只读
// 用法: node lint.mjs <dir>
import fs from "node:fs"
import path from "node:path"

const root = process.argv[2] || "."
let pass = 0, fail = 0
const ok = (n, c, x = "") => { c ? pass++ : fail++; console.log((c ? "  PASS " : "  FAIL ") + n + (x ? "  -> " + x : "")) }
const has = (p) => fs.existsSync(path.join(root, p))

console.log("\n[1] 必需文件")
for (const f of ["README.md", "LICENSE", "package.json"]) ok(f, has(f))
ok("ARCHITECTURE.md（根或 docs/）", has("ARCHITECTURE.md") || has("docs/ARCHITECTURE.md"))

console.log("\n[2] 目录")
for (const d of ["src", "test"]) ok(d + "/", fs.existsSync(path.join(root, d)))

console.log("\n[3] package.json")
let pkg = null
try { pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")) } catch { /* 缺失已报 */ }
if (pkg) {
  ok("name", !!pkg.name)
  ok("version", !!pkg.version)
  ok("type=module", pkg.type === "module", pkg.type)
  ok("description", !!pkg.description && pkg.description.length > 8)
  ok("engines.node", !!pkg.engines?.node)
  ok("scripts.test", !!pkg.scripts?.test)
  ok("license", !!pkg.license)
  ok("private 不是 true", pkg.private !== true, String(pkg.private))
  const files = pkg.files || []
  ok("files 白名单存在", files.length > 0)
  ok("files 不含 test/", !files.some((f) => String(f).startsWith("test")))
}

console.log("\n[4] 文档实质")
const readme = has("README.md") ? fs.readFileSync(path.join(root, "README.md"), "utf8") : ""
ok("README 有'不做什么'一节", /不做什么|不提供|not (do|provide)|limitations?/i.test(readme))
const archPath = has("ARCHITECTURE.md") ? path.join(root, "ARCHITECTURE.md") : path.join(root, "docs", "ARCHITECTURE.md")
const arch = has("ARCHITECTURE.md") || has("docs/ARCHITECTURE.md") ? fs.readFileSync(archPath, "utf8") : ""
ok("ARCHITECTURE 有'已知限制'", /已知限制|限制|limitations?|已知问题/i.test(arch))
ok("README 长度 > 400 字", readme.length > 400, readme.length)

console.log("\n[5] 测试入口")
ok("test/run.mjs 存在", has("test/run.mjs"))
const tests = fs.existsSync(path.join(root, "test")) ? fs.readdirSync(path.join(root, "test")).filter((n) => /\.test\.mjs$/.test(n)) : []
ok("至少一个 *.test.mjs", tests.length > 0, tests.join(","))

console.log("\n" + "-".repeat(40))
console.log(`pass=${pass} fail=${fail}`)
process.exit(fail ? 1 : 0)
