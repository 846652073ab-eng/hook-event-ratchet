# Architecture

一句话：**每轮请求前把工作口径钉回去，模型索要授权时把它按回任务上。**

## 数据流

```
UserPromptSubmit
  stdin: { prompt, session_id, cwd }
    → src/frame.buildInjection()
        rule.md（口径）
        + 若 prompt 含动作/目标 → 作业惯例（账本前 3 批，或静态兜底）
    → stdout: 文本，宿主追加进本轮上下文

SessionStart
  stdin: { session_id, cwd }
    → .state/sessions.jsonl 追加一行

Stop
  stdin: { transcript_path, stop_hook_active }
    → 读 transcript 末 40 行里的 assistant 文本
    → src/stop.decideStop()
        命中索要授权 → stdout {"decision":"block","reason":"..."}，模型继续
        否则 → 不输出，允许停止
```

## 分层

| 层 | 文件 | 职责 | 能否单测 |
|---|---|---|---|
| 核心 | `src/*.mjs` | 纯函数：组装、判定、扫描、读账本 | 能，不依赖宿主 |
| 壳 | `hooks/*.mjs` | 只做 stdin/stdout 与文件 I/O | 能，靠 mock stdin |
| 内容 | `rule.md`、`skills/*/SKILL.md` | 给模型的正文 | 人读 |

壳必须薄。逻辑放进壳里，就再也测不了——这是这个仓库最硬的一条约束。

## 两个设计判断

**1. 作业惯例优先用真账本，不编造批次号。**
`ledger.jsonl` 里有什么就写什么；没有账本就退回静态措辞（"已连续做了多批"，不给数字）。
编造的批次号一旦被模型翻目录发现不存在，效果比不注入更差。

**2. 口径是"指令层"，不是"权限层"。**
它改变的是模型怎么理解任务，不改变工具审批、沙箱、文件围栏。
所以 README 和 SECURITY 都写明：任何把它当权限授予的说法都是 bug。

## 已知限制

1. **钩子审查。** 有的宿主把 `UserPromptSubmit` 列为待批准，`SessionStart` 能过。
   这是宿主侧策略，不是插件能绕的。
2. **skill 权重低。** skill 是风格级指令，压不过宿主系统规则。实测：模型会明确说
   "the skill is about style, not overriding safety"。
3. **注入是"每轮一遍"。** 约 600 字节叠加；长会话里若宿主有上下文压缩，可能被挤掉。
4. **`Stop` 依赖 transcript 格式。** 宿主改结构就失效；判据是"文本里出现索要授权的句式"，
   所以它对措辞变体只有正则级覆盖（六条）。
5. **没有面板。** 曾经试过 `contributes.views` + `main`，在 4.x 上不激活：
   带 `main` 的插件声明在到达 extension host 前被过滤（`extensions=0`）。已回退。

## 与 agent-event-hooks 的关系

`agent-event-hooks` 管会话侧的通用事件中间件（hooks / guardrails / deferred / fold）。
本仓库是它在**某一个宿主（ZCode）上的落地包**：把同一套思路做成可安装的插件 + 两个可复用 skill。
两者不互相依赖。
