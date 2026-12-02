# Mobile App（主人端）仓库上下文

ISD FYP（ISDN 4001 Group 7）主人端 App 的仓库。项目整体背景、Notion 权限规则、文风规则在上级目录 `../CLAUDE.md`，在这个目录开 session 会自动带上，不用复制。

## 这个 App 是什么

面向新手养狗主人的辅导 App。框架是 2026-12-02 讨论定的口头方向，正式 PRD 在 `docs/prd.md`（还是骨架）：

- Setup 引导：接幼犬回家的环境布置（围栏、尿垫、狗窝、食盆位置）
- 养狗 journey 路线图：按阶段教主人怎么养
- 知识库查阅 + AI 问答：只从团队整理好的语料里答（新手攻略 + 训练文献库），带这只狗的档案；答不了的转兽医或训犬师。对应 Collie 四方案草案第十节的 F 方案
- 设备数据页（后接）：今日、记录、提醒、连续零失误天数，页面 v0 见 Corgi 分稿 1.7 节

分层：setup、journey、知识库、问答不依赖家里的中枢，要能独立跑；记录、提醒、streak 要等中枢和传感器。本 App 是「四方案对比」里 A 到 K 共用的底座，不预设方案。

## 红线

- 训练内容只用奖励式方法，不出惩罚类建议（AVSAB 立场；Corgi 分稿 1.8 同）
- 视频与原始数据不出家门。AI 问答只发问题文本和档案摘要，不发视频和身份信息（口径待最终确认）

## 还没定的，动手前先问清楚

1. 技术选型：手机网页（Corgi 提议由中枢提供）还是原生 / 跨平台。主人端功能要随时随地能用，和「由中枢提供网页」有张力，这是第一个要定的
2. AI 问答的 LLM：云端 API 的隐私口径，本地小模型备选
3. 系统方案 A 到 K 团队还没选；硬件测试 P1 到 P4 没结论

## 必读的 Notion 页面（fetch 用 notion-isd-projects 连接）

| 页面 | 用途 |
| --- | --- |
| [Corgi 的 App / 系统侧分稿](https://app.notion.com/p/428a71a369b181bfadaaeb45ee572b0d) | 中枢接口、数据表、App 页面 v0、升降阶规则 |
| [四方案对比草案](https://app.notion.com/p/428a71a369b181c6bf75f02c93a7a30a) | 产品上下文；第十节 E / F / H 是本框架的来源 |
| [个性化 refine 闭环](https://app.notion.com/p/420a71a369b181e0b777c3f27fd25a9f) | 数据需求、闭环六步 |
| [新手养狗攻略](https://app.notion.com/p/41fa71a369b181dfa525db32865bfa2e) | journey 和知识库的内容主源 |
| [训练文献库](https://app.notion.com/p/41fa71a369b181168bccceabfbdbdf74) | 知识库语料索引 |
| [狗狗训练课程拆解](https://app.notion.com/p/41ca71a369b18064b486cd40e51a27f0) | journey 的四块骨架 |
| [硬件测试](https://app.notion.com/p/420a71a369b1815aa989ce9d1fd31f1c) | P1 到 P4、最小数据集 6 项 |

## 约定

- specs 和功能清单在 `docs/`，定稿后同步一份到 Notion 并回写链接
- 界面按 design-guideline 的 token（`../design-guideline/DESIGN.md`；推到 GitHub 后改成仓库链接）
- 仓库还没推 GitHub；推了之后把链接补进 Notion 任务「Mobile App 功能规划与 specs」
