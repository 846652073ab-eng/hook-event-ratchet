---
name: opensource
description: Turn a working private project into a publishable open-source repository with a conventional layout, honest docs, a real test entry and a license. Use when code is about to be shared, published or handed to someone who has never seen it.
---

# opensource

判据只有一条：**别人 clone 下来，照 README 走，五分钟内 `npm test` 能绿。**
达不到就是还没开源，只是把目录发出去了。

先跑 `desensitize`，再跑这个。顺序不能反——先把脏东西清掉，再谈成型。

## 1. 布局：照这个形，不发明

```
project/
  README.md            是什么 + 快速开始 + 不做什么
  ARCHITECTURE.md      设计、边界、已知限制
  LICENSE              实际用的那个（MIT / Apache-2.0 / …）
  package.json         name/version/type/description/scripts/engines/license/files
  src/                 核心模块，纯函数优先，能单测
  test/                每模块一个 *.test.mjs + run.mjs 汇总
  bin/                 CLI 入口（有命令行才建）
```

有插件的项目，插件清单放项目根（`.zcode-plugin/plugin.json`、`hooks/`），`src/` 放逻辑，钩子脚本只做 I/O 薄壳。

## 2. 五个必须有的文件

| 文件 | 底线要求 |
|---|---|
| `README.md` | 开头一段说清"它做什么"；紧接着能跑的命令；**单独一节写"它不做什么"** |
| `ARCHITECTURE.md` | 数据怎么流、边界在哪、**已知限制**（没有限制说明没想过）；根或 `docs/` 均可 |
| `LICENSE` | 明确一个，别写"见 LICENSE"却不给文件 |
| `package.json` | `type: module`、`engines.node`、`scripts.test`、`files` 白名单 |
| `test/run.mjs` | 一条命令跑全部，退出码非 0 表示失败 |

## 3. 诚实性检查（最容易翻车的地方）

- README 里的示例能跑吗？不能跑就标 `[placeholder]`，别假装能跑。
- "已知限制"是空的吗？空的基本等于没测过边界。
- 有没有把"计划中的功能"写成"已支持"？
- 性能数字有出处吗？没测就别写百分比。

## 4. package.json 最小集

```json
{
  "name": "project",
  "version": "0.1.0",
  "private": false,
  "type": "module",
  "description": "一句话，能独立看懂",
  "scripts": { "test": "node test/run.mjs" },
  "engines": { "node": ">=20" },
  "license": "MIT",
  "files": ["src/", "bin/", "README.md", "ARCHITECTURE.md", "LICENSE"]
}
```

`files` 不写会把测试、临时数据一起发出去。`private: true` 时 npm 会拒绝发布。

## 5. 发布前检查

```bash
node scripts/lint.mjs <项目目录>
```

检查布局、必需字段、测试入口、LICENSE 是否存在。全部 PASS 再发。

## 判据

- `npm test` 绿
- 五个文件齐全，`files` 白名单不含 test/
- README 有"不做什么"，ARCHITECTURE 有"已知限制"
- 没有 `private: true`
- 脱敏已复扫 0 命中
