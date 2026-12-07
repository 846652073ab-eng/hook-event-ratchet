// contract.mjs —— 插件清单契约：名字/路径/事件必须自洽
import { readFileSync, existsSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { dirname, join } from "node:path"
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..")
export function run(ok) {
  const pj = join(ROOT, ".zcode-plugin", "plugin.json")
  ok("插件清单存在", existsSync(pj))
  const p = JSON.parse(readFileSync(pj, "utf8"))
  ok("name 为 hook-event-ratchet", p.name === "hook-event-ratchet", p.name)
  ok("engines.zcode 形如 ^x.y.z", /^\^?\d+\.\d+\.\d+$/.test(p.engines?.zcode || ""), p.engines?.zcode)
  ok("hooks 指向 hooks/hooks.json", p.hooks === "./hooks/hooks.json", p.hooks)
  const hj = JSON.parse(readFileSync(join(ROOT, "hooks", "hooks.json"), "utf8"))
  const evs = Object.keys(hj.hooks || {})
  ok("注册 3 个事件", evs.length === 3, evs.join(","))
  const cmds = Object.values(hj.hooks).flatMap((g) => g.flatMap((x) => x.hooks.map((h) => h.command)))
  ok("命令用 CLAUDE_PLUGIN_ROOT", cmds.every((c) => c.includes("${CLAUDE_PLUGIN_ROOT}")), cmds[0])
  ok("无绝对路径", cmds.every((c) => !/[A-Za-z]:\\|\/home\//.test(c)))
  ok("无 echo 探针残留", cmds.every((c) => !/echo HIT/.test(c)))
}
