# 内容目录

App 的知识库和 Journey 卡片从团队 Notion 材料导入，一张卡一个 Markdown。Notion 是 source of truth：改内容先改 Notion，再重新导入。

## 目录

```
content/
  README.md          本文件
  sources.yml        文献库 25 份的 id、标题、链接、核对状态
  kb/                知识库卡，按模块分目录
  journey/           Journey 卡，按阶段分目录
```

## 卡片格式

frontmatter 必填字段：

| 字段 | 说明 |
| --- | --- |
| `id` | 全局唯一，如 `kb.housetraining`、`journey.preparation.01` |
| `title` | 标题 |
| `module` | 所属模块或阶段 |
| `status` | `draft` 或 `reviewed`。构建只装 `reviewed` 的卡 |
| `notion` | 来源页的 `page_id` 和 `url`，加 `fetched_at`（抓取日期） |
| `sources` | 数组，每项 `{ id, verification }`。`verification` 取 `read`（已读原文）、`paraphrased`（转述）、`unverified`（未核实），沿用 Corgi 分稿的标记口径 |

journey 卡多一个 `trigger`：按月龄、到家周数、阶段、天数解锁。`sources.yml` 里登记过的来源才能被 `sources` 引用，`scripts/check-content.mjs` 会查。

示例：

```markdown
---
id: kb.housetraining.signals
title: 排泄前兆信号
module: kb.housetraining
status: draft
notion:
  page_id: 41fa71a369b181dfa525db32865bfa2e
  url: https://app.notion.com/p/41fa71a369b181dfa525db32865bfa2e
  fetched_at: 2026-12-03
sources:
  - id: akc-potty
    verification: read
---
（正文）
```

## 导入和审查流程

1. 用 Notion 读出材料，整理成 `status: draft` 的卡
2. 用户过内容；数字和出处请 Retriever 核
3. 通过后把 `status` 改成 `reviewed`，跑 `scripts/build-content.mjs` 生成 `cards.json`
4. 攻略以后更新：先改 Notion，重新导出，diff 给用户看，再更新 reviewed

## 红线检查清单（KB-05）

导入和改卡时逐条过：

1. 全文不含惩罚类建议：打、骂、弹鼻、喷水、电击、吓阻的声音都不出现。「中断」类动作写成「平静中断（拍手或 oh-oh，不吓不骂），立刻带到定点」，AKC 和 SF SPCA 口径
2. Retriever 已核对推翻的说法不进内容：「排泄后 1 到 3 秒给零食」（没有原文，AKC 写的是「立即」）；「搬家或换环境后退步 1 到 2 周」（原文没写）；「文献说每月称一次」（没核到出处）
3. 每个数字必须有来源和核对状态；转述要标转述
4. 来源冲突两边并列写，不替读者选边（如憋尿的两套口径、社会化课的疫苗门槛）
5. 训犬师访谈（Yuki 页）的内容标注为「训犬师口径」，和文献口径分开呈现

## 教案卡格式（journey 卡正文）

照本地 golden standard 稿的格式：目标 / 主人分步动作 / 奖励时机 / 通过标准 / 来源。

## 五个阶段的并法（待用户过目）

到家前、观察期、建立期、扩区期、巩固期。来源是三处的合并：

- 设计页「幼犬训练辅助延伸」的时间线：到家前、1 到 3 天、第 1 周、第 2 周到学会、长期巩固
- Corgi 分稿 1.5 的引擎状态：观察期（1 到 3 天）、建立期、扩区期、退回
- 本地 `trainer-curriculum-research-2026-11-18.md` 的主线：到日前 setup、Day 1-3 观察期、Week 1 习惯建立、Week 2+ 主动训练、streak 达标扩区、长期巩固

合并时把「第 1 周习惯建立」和「第 2 周主动训练」都归进建立期，扩区期对应 streak 达标后。并得对不对，过内容时定。
