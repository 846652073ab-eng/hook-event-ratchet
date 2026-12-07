---
name: desensitize
description: Turn a working project into a distributable one by removing local paths, credentials, internal addresses and personal identifiers, then proving the result is clean. Use before sharing, packaging, publishing or handing a repo to someone else.
---

# desensitize

目标不是"看起来干净"，是**扫两遍都是 0 命中**。

## 1. 先扫，别先改

```bash
node scripts/scan.mjs <目录>
```

输出 `文件:行 类型 命中内容`。一次扫完再动手，避免边改边漏。

## 2. 五类必扫

| 类 | 长什么样 | 处理 |
|---|---|---|
| 本机路径 | `<用户目录>\…`、`~/…`、`%USERPROFILE%` 展开后的绝对路径 | 换成相对路径或 `${PLUGIN_ROOT}` 一类占位 |
| 凭据 | `sk-…`、`ghp_…`、`AKIA…`、`xoxb-…`、32~64 位十六进制串 | **直接删**，不要替换成假 key（假 key 会被当真的调） |
| 内网地址 | `10.x`、`172.16-31.x`、`192.168.x`、`*.local`、局域网主机名 | 换成 `TARGET` / `HOST` |
| 个人标识 | 用户名、邮箱、手机号、设备 id、账号 id | 删或换成 `USER` / `MAIL` |
| 临时路径 | `<盘>\<临时目录>`、`/tmp/<name>`、`~/.cache/…` 具体目录 | 删；需要就改成运行时计算 |

## 3. 替换要成体系

同一个概念全项目统一占位，不要一处 `TARGET` 一处 `目标站`：

```
TARGET / TARGET_URL / HOST / PORT     目标
PLUGIN_ROOT / DATA_DIR                路径
TOKEN / API_KEY / SECRET              凭据（优先删除而非占位）
USER / MAIL / DEVICE_ID               身份
```

## 4. 改完必须复扫

```bash
node scripts/scan.mjs <目录>   # 期望：0 命中
```

有命中就回到第 2 步。**不复扫等于没做。**

## 5. 这些不要动

- 协议名、公开服务域名（`api.example.com` 是文档示例，不算泄漏）
- 代码里本来就要用的相对路径（`./view/index.html`）
- 版本号、包名、许可证信息
- 已公开的仓库地址

误删功能路径比留一处路径更糟——前者直接坏，后者只是不够干净。

## 5.5 测试样本怎么办

脱敏扫描一定会扫到你自己的测试夹具（假 key、假路径）。不要为此放宽规则，用**行内标记**：

```js
writeFileSync(f, "key sk-abcdef1234567890") // scan:ignore 刻意构造的脏样本
```

扫描器见到 `scan:ignore` 跳过该行。规则不放宽，样本可保留。

## 6. 顺带检查的三个地方

1. **注释**：最常忘记，`// 张三的机器上测试` 一样是本机信息
2. **示例配置**：`config.example.json` 里的真实值
3. **提交历史**：如果目录有 `.git`，文件改干净了但历史里还在——要分发就导出干净副本，别只改工作区

## 判据

- 复扫 0 命中
- 所有功能路径仍可解析（`node --check`、JSON 解析、构建通过）
- 没有把凭据替换成"看起来像真的"假值
