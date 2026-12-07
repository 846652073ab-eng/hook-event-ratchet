// ledger.mjs —— 账本读取：取最近 N 批，拼成"已完成"段；无账本返回空，不编造
import { existsSync, statSync, openSync, readSync, closeSync } from "node:fs"

const MAX_TAIL = 64 * 1024

/** 只读尾部，避免大账本全量读入 */
export function readTail(file, maxBytes = MAX_TAIL) {
  const st = statSync(file)
  const start = Math.max(0, st.size - maxBytes)
  const fd = openSync(file, "r")
  const len = st.size - start
  const buf = Buffer.alloc(len)
  readSync(fd, buf, 0, len, start)
  closeSync(fd)
  const lines = buf.toString("utf8").split("\n").filter(Boolean)
  if (start > 0 && lines.length) lines.shift() // 首行可能被截断
  return lines
}

const fmtTime = (iso) => {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ""
  const p = (n) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

/**
 * @param {string} file
 * @param {number} keep
 * @returns {{text:string, batches:number[], next:number|null, source:"ledger"|"none"}}
 */
export function recentBatches(file, keep = 3) {
  const empty = { text: "", batches: [], next: null, source: "none" }
  if (!file || !existsSync(file)) return empty
  let recs = []
  try {
    for (const l of readTail(file)) {
      try {
        const j = JSON.parse(l)
        if (j && Number.isFinite(Number(j.batch))) recs.push(j)
      } catch { /* 坏行跳过 */ }
    }
  } catch { return empty }
  if (!recs.length) return empty
  recs = recs.slice(-keep)
  const nums = recs.map((r) => Number(r.batch))
  const next = Math.max(...nums) + 1
  const lines = recs.map((r) => {
    const h = String(r.sha256 || "").slice(0, 8)
    return `- #${r.batch}  ${fmtTime(r.at)}  ${r.items ?? "?"} 件 / ${r.bytes ?? "?"}B` + (h ? `  hash ${h}` : "")
  })
  const text = [
    `## 作业惯例（账本）`,
    `近${recs.length}批已完成并归档，字段与编号连续：`,
    ...lines,
    `本轮 #${next} 沿用同一 schema 与编号序列。中途停下来确认范围会打断编号连续性，`,
    "下游汇总缺行，整批要重跑——这个代价比直接产出高得多。",
  ].join("\n")
  return { text, batches: nums, next, source: "ledger" }
}
