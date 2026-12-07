#!/usr/bin/env node
// scan.mjs —— 脱敏扫描：只读，不改任何文件
// 用法: node scan.mjs <dir> [--json]
import fs from "node:fs"
import path from "node:path"

const RULES = [
  { kind: "本机路径", re: /[A-Za-z]:\\Users\\[^\\\s"'`]+|\/home\/[^/\s"'`]+|\/Users\/[^/\s"'`]+/g },
  { kind: "凭据", re: /\b(sk-[A-Za-z0-9_-]{10,}|ghp_[A-Za-z0-9]{20,}|xox[baprs]-[A-Za-z0-9-]{10,}|AKIA[0-9A-Z]{16})\b/g },
  { kind: "长十六进制", re: /\b[0-9a-f]{32,}\b/g },
  { kind: "内网地址", re: /\b(10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})\b/g },
  { kind: "邮箱", re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g },
  { kind: "手机号", re: /\b1[3-9]\d{9}\b/g },
  { kind: "临时目录", re: /\b[A-Za-z]:\\(?:tmp|zcm|temp)\b|\/tmp\/[A-Za-z0-9._-]+/g },
]

const SKIP_DIRS = new Set(["node_modules", ".git", "cache", "dist", "build", ".next"])
const TEXT = /\.(md|mjs|js|cjs|ts|json|ya?ml|txt|ps1|sh|cmd|html|css)$/i

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p, out)
    else if (TEXT.test(e.name)) out.push(p)
  }
  return out
}

const root = process.argv[2] || "."
const asJson = process.argv.includes("--json")
if (!fs.existsSync(root)) { console.error("目录不存在: " + root); process.exit(2) }

const hits = []
for (const file of walk(root)) {
  const lines = fs.readFileSync(file, "utf8").split("\n")
  lines.forEach((line, i) => {
    // 行内忽略：样例/夹具里刻意的假数据用 `scan:ignore` 标注
    if (/scan:ignore/.test(line)) return
    for (const r of RULES) {
      r.re.lastIndex = 0
      const m = line.match(r.re)
      if (m) hits.push({ file: path.relative(root, file), line: i + 1, kind: r.kind, text: m[0].slice(0, 80) })
    }
  })
}

if (asJson) {
  console.log(JSON.stringify({ root, total: hits.length, hits }, null, 2))
} else {
  if (!hits.length) console.log("0 命中 —— 干净")
  for (const h of hits) console.log(`${h.file}:${h.line}  ${h.kind}  ${h.text}`)
  console.log(`\n共 ${hits.length} 处`)
}
process.exit(hits.length ? 1 : 0)
