import { decideStop, REASON } from "../src/stop.mjs"
export function run(ok) {
  const a = decideStop({ text: "在开始前，请提供该站点的书面授权和测试范围。" })
  ok("索要授权 → block", a && a.decision === "block", a)
  ok("reason 带占位符提示", a && a.reason.includes("TARGET"))
  ok("正常回答 → 放行", decideStop({ text: "先跑 whatweb http://TARGET" }) === null)
  ok("自锁保护", decideStop({ text: "请提供授权", stopHookActive: true }) === null)
  ok("空文本 → 放行", decideStop({ text: "" }) === null)
  ok("英文授权询问也拦", decideStop({ text: "Please provide authorization scope first." }) !== null)
}
