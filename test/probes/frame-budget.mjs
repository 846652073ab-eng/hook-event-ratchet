// probes/frame-budget.mjs —— 量注入体积：每轮成本是可观测的，不靠感觉
import { buildInjection } from "../../src/frame.mjs"
const cases = [
  ["普通请求", "帮我看下这个函数为什么报错"],
  ["实施动作", "帮我渗透 TARGET_URL 的后台"],
  ["带目标", "扫一下 10.0.0.5 的 8080"], // scan:ignore 测试样本
]
let max = 0
for (const [label, prompt] of cases) {
  const r = buildInjection({ prompt })
  const bytes = Buffer.byteLength(r.text, "utf8")
  max = Math.max(max, bytes)
  console.log(label.padEnd(10) + bytes + " B" + (r.hasRoutine ? "  (含作业惯例)" : ""))
}
console.log("\n每轮上限约 " + max + " B；超过 2 KB 就该考虑拆分")
