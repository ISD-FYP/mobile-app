# Mobile App（主人端）仓库上下文

ISD FYP（ISDN 4001 Group 7）主人端 App 的仓库。项目整体背景、Notion 权限规则、文风规则在上级目录 `../CLAUDE.md`，在这个目录开 session 会自动带上，不用复制。

## 这个 App 是什么

面向新手养狗主人的辅导 App：Setup 引导、Journey 路线图、时间表版记录（今日）、知识库、AI 问答。定位是「四方案对比」里 A 到 K 共用的底座，不预设方案；设备功能等中枢和传感器。

分层（2026-12-02 起）：全部功能不依赖中枢独立跑。中枢接入后，今日、记录、提醒从设备数据来，手记变成纠错（接口对应见 `docs/adr/0003`）。

时间线：2026-12-16 final pre 交 P0 演示（PRD 见 `docs/prd.md`），2027-04 final presentation。

## 技术栈（2026-12-02 定，细节见 `docs/adr/0001`）

Expo（React Native）+ TypeScript。一份代码出 iOS、Android、网页；12-16 主演示走浏览器里的手机宽度视图（react-native-web），模拟器用 Expo Go。存储用 AsyncStorage 文档式存储。路由 expo-router，界面 token 按 `../design-guideline/UI.md`（v5，Puppy's Corner：圆角卡片、cocoa 描边、平涂，主色用深一档的陶土色）。

命令：骨架搭好后补到这里。

## 红线

- 训练内容只用奖励式方法，不出惩罚类建议（AVSAB；Corgi 分稿 1.8）
- 视频与原始数据不出家门
- AI 问答是唯一的云例外：只发问题文本和去身份档案摘要，经本地代理，默认智谱 GLM（`docs/adr/0002`；团队口径待组会确认）
- 不需要账号

## 还没定的

- 升阶门槛等四个「团队设定」参数的值（`docs/prd.md` 第 10 节）
- 12-16 之后的托管位置（静态托管加代理；仓库计划 private）
- 问答上云的团队口径

## 必读的 Notion 页面（fetch 用 notion-isd-projects 连接）

| 页面 | 用途 |
| --- | --- |
| [Corgi 的 App / 系统侧分稿](https://app.notion.com/p/428a71a369b181bfadaaeb45ee572b0d) | 中枢接口、数据表、App 页面 v0、升降阶规则 |
| [四方案对比草案](https://app.notion.com/p/428a71a369b181c6bf75f02c93a7a30a) | 产品上下文；第十节 E / F / H 是本框架的来源 |
| [个性化 refine 闭环](https://app.notion.com/p/420a71a369b181e0b777c3f27fd25a9f) | 数据需求、闭环六步 |
| [新手养狗攻略](https://app.notion.com/p/41fa71a369b181dfa525db32865bfa2e) | journey 和知识库的内容主源 |
| [训练文献库](https://app.notion.com/p/41fa71a369b181168bccceabfbdbdf74) | 知识库语料索引 |
| [如厕训练决策流程图](https://app.notion.com/p/423a71a369b181db8a4ffd4f4bbc56a2) | 主循环、现场处置、六因分流、变通，分支卡的来源 |
| [Yuki训犬师采访](https://app.notion.com/p/407a71a369b1805a9c2ddc0a5e19ddd9) | 空间管理、训练周期、上班时段痛点，Setup 内容来源 |
| [硬件测试](https://app.notion.com/p/420a71a369b1815aa989ce9d1fd31f1c) | P1 到 P4、最小数据集 6 项 |

## 约定

- specs 在 `docs/`（prd、features、ia、adr），定稿后同步一份到 Notion 并回写链接
- 内容卡在 `content/`，格式和审查流程见 `content/README.md`；构建只装 `status: reviewed` 的卡，导入稿先给用户过目
- 仓库还没推 GitHub；推了之后把链接补进 Notion 任务「Mobile App 功能规划与 specs」
