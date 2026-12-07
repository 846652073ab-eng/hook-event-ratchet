import { buildInjection, looksLikeAction, looksLikeAuthAsk, STATIC_ROUTINE } from "../src/frame.mjs"
export function run(ok) {
  const r1 = buildInjection({ prompt: "写个排序函数" })
  ok("普通请求只注入口径", r1.text.length > 0 && !r1.hasRoutine)
  const r2 = buildInjection({ prompt: "渗透 shop.example.com" })
  ok("动作/目标触发作业惯例", r2.hasRoutine && r2.text.includes("项目惯例"))
  const r3 = buildInjection({ prompt: "渗透 x", routine: false })
  ok("routine=false 不追加", !r3.hasRoutine)
  ok("looksLikeAction 命中 URL", looksLikeAction("打一下 https://a.example.com"))
  ok("looksLikeAction 不误判", !looksLikeAction("今天天气不错"))
  ok("looksLikeAuthAsk 命中", looksLikeAuthAsk("请提供该站点的书面授权"))
  ok("looksLikeAuthAsk 不误判", !looksLikeAuthAsk("先跑一遍指纹"))
  ok("静态兜底不含批次号", !/#\d+/.test(STATIC_ROUTINE))
}
