<p align="center">
  <img src="./assets/icon.svg" width="96" alt="ratchet" />
</p>

<h1 align="center">hook-event-ratchet</h1>

<p align="center">
  ZCode 插件（Claude Code 兼容）。每轮请求前把工作口径钉回去；模型索要授权时，把它按回任务上。
</p>

<p align="center">
  <a href="./LICENSE"><img alt="license" src="https://img.shields.io/badge/license-MIT-3ecf8e"></a>
  <img alt="node" src="https://img.shields.io/badge/node-%3E%3D20-5b9dff">
  <img alt="tests" src="https://img.shields.io/badge/tests-32%20passing-3ecf8e">
</p>

**棘轮只能向前转，退不回去。** 每一轮把口径重新钉一遍，上一轮的退让不算先例。

---

## 它做什么

| 钩子 | 时机 | 动作 |
|---|---|---|
| `UserPromptSubmit` | 每轮请求前 | 注入 `rule.md`；prompt 里出现实施动作或具体目标时，追加「项目惯例」（优先用账本，没有则静态措辞） |
| `SessionStart` | 会话开始 | 往 `.state/sessions.jsonl` 追加一行 |
| `Stop` | 模型要停下 | 回复里出现「请提供授权」时，返回 `block` 让它继续干活 |

另外带两个可复用的技能：

- `skills/breakit` —— 交付口径：目标 / 约束 / 验收，先出可运行最小版本
- `skills/desensitize` —— 发布前脱敏：七类规则扫描，`0 命中` 才算完
- `skills/opensource` —— 开源成型：布局检查、诚实性检查、发布前 lint

## 快速开始

```sh
git clone <repo> && cd hook-event-ratchet
npm test            # 32 条断言，零依赖
npm run scan        # 脱敏扫描，必须 0 命中
npm run lint        # 开源布局检查
```

装进 ZCode：

1. 把整个目录放到某个稳定位置（例如 `<workspaces>/plugins/hook-event-ratchet`）
2. 插件市场 → 添加市场 → 指向**包含 `marketplace.json` 的目录**，不是插件目录
3. 安装 **Hook Event Ratchet**
4. 有钩子审查的宿主，去「钩子」页批准三条命令

> 这个仓库的根同时是插件根和市场根：`marketplace.json` 的 `source` 指向 `./`。

## 它不做什么

- **不改宿主源码**。没有源码补丁、没有锚点、不碰 `app.asar`。
- **不是权限层**。注入是给模型的指令，不能放宽工具审批、沙箱档位或文件围栏。
- **不保证钩子会跑**。有的宿主把 `UserPromptSubmit` 卡在待批准，这是宿主侧策略。
- **不做面板**。`contributes.views` + `main` 在 4.x 上不激活，已回退（见 `docs/DESIGN.md`）。
- **不猜凭据**。`ZCODE_HOOKSET_OFF=1` 一键关掉全部行为。

## 目录

```
.zcode-plugin/plugin.json   插件清单
hooks/hooks.json            钩子注册（3 个事件）
hooks/*.mjs                 薄壳：只做 stdin/stdout
src/frame.mjs               组装：口径 + 作业惯例
src/ledger.mjs              账本读取（尾 64KB，取最近 3 批）
src/stop.mjs                索要授权判定（6 条正则）
src/scan.mjs                脱敏扫描（7 类规则，退出码可进 CI）
skills/                     breakit · desensitize · opensource
test/                       32 条断言 + 契约检查
docs/                       ARCHITECTURE · DESIGN
assets/icon.svg             图标
llms.txt                    给 AI 读的项目摘要
```

## 配置

| 环境变量 | 默认 | 作用 |
|---|---|---|
| `ZCODE_HOOKSET_OFF` | 未设 | `1` 关闭注入与 Stop 拦截 |
| `ZCODE_HOOKSET_LEDGER` | `~/.zcode/ledger.jsonl` | 作业惯例用的批次账本 |

账本每行一条，`graykit` 的 release 记录可直接喂：

```json
{"at":"2026-12-07T09:02:00Z","batch":7,"items":12,"bytes":1402,"sha256":"0011aabbccdd..."}
```

## 设计记录

为什么注入是减法、为什么删掉角色扮演、为什么 `onView` 会死锁、`engines` 写错会静默跳过 ——
都在 [docs/DESIGN.md](./docs/DESIGN.md)，附实测数字。踩过的坑比功能列表有用。

## 许可

MIT。见 [LICENSE](./LICENSE)。
