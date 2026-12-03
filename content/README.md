# 内容目录

App 的知识库和 Journey 卡片来自团队 Notion 材料。Notion 是 source of truth：改内容先改 Notion，再重新导入。当前实现为了界面走查会装入草稿，草稿不等于已经过内容审核。

## 目录

```
content/
  README.md                 本文件
  sources.json              来源的 id、标题、公开链接或 Notion 链接
  journey.ts                Journey 的 19 张教案卡和路线分节
  setup.ts                  布置要点、装备清单和上班时段说明
scripts/
  import-guide.mjs          把攻略 Markdown 拆成知识库卡
src/content/
  generated/kb.json         生成的 21 张知识库卡，提交进仓库
  index.ts                  Markdown 解析和本机搜索
  faq.ts                    离线预设问答
  sources.ts                来源读取
```

## 知识库导入

先从 Notion 导出最新攻略，再跑：

```bash
node scripts/import-guide.mjs --guide=/path/to/puppy-guide.md
```

脚本产出 `src/content/generated/kb.json`：五张时间线卡、九张训练模块卡、六张冲突点卡，另有一张各来源一致点卡。生成的 JSON 要提交，`pnpm build` 不依赖 Notion，也不访问网络。

导入后把 diff 给用户看。用户过内容，数字和出处请 Retriever 核。当前 JSON 没有逐卡审核状态，整份生成文件在用户过目之前都按草稿对待。

攻略以后更新也是同一条流程：先改 Notion，重新导出，重新生成，diff 给用户看。不做自动同步。

## Journey 教案卡

`content/journey.ts` 里一张卡一个对象，字段包括：

| 字段 | 说明 |
| --- | --- |
| `id`、`track`、`unit` | 卡片 id、主线或选修、所属阶段 |
| `title`、`icon` | tile 上的标题和图标 |
| `goal`、`steps`、`reward`、`pass` | 目标、主人分步动作、奖励时机、通过标准 |
| `passIsTeamDefault` | 通过标准里的数字是团队设定时标出来 |
| `read` | 深入阅读的知识库卡 id |
| `sources` | 来源 id 和这条来源支持哪一句 |
| `status` | `draft` 或 `reviewed`，目前全部是 `draft` |

主线五段：到家前、观察期、建立期、扩区期、巩固期。界面上一张卡一块 tile，左右交替向下。当前阶段以前的主线卡可以打卡，未解锁的卡仍能阅读，选修卡不受主线阶段限制。

五段来自三处材料的合并：设计页的时间线、Corgi 分稿 1.5 的引擎状态、本地 `trainer-curriculum-research-2026-11-18.md` 的主线。「第 1 周习惯建立」和「第 2 周主动训练」归进建立期，扩区期对应 streak 达标后。并法和正文都要在内容审核时确认。

## 来源和自动检查

知识库、教案、Setup 和排程规则引用的来源 id 必须能在 `content/sources.json` 里找到。公开文献给原链，团队材料给 Notion 链接。`tests/unit/content.test.ts` 会检查来源、知识库卡数量、卡片之间的链接、搜索和部分红线措辞。

改内容后跑：

```bash
pnpm test
pnpm typecheck
pnpm build
```

## 红线检查清单（KB-05）

自动检查不能替代逐条人工审查。导入和改卡时过一遍：

1. 全文不含惩罚类建议：打、骂、弹鼻、喷水、电击、吓阻的声音都不出现。「中断」类动作写成「平静中断（拍手或 oh-oh，不吓不骂），立刻带到定点」，AKC 和 SF SPCA 口径
2. Retriever 已核对推翻的说法不进内容：「排泄后 1 到 3 秒给零食」（没有原文，AKC 写的是「立即」）；「搬家或换环境后退步 1 到 2 周」（原文没写）；「文献说每月称一次」（没核到出处）
3. 每个数字必须有来源和核对状态；转述要标转述
4. 来源冲突两边并列写，不替读者选边，如憋尿的两套口径、社会化课的疫苗门槛
5. 训犬师访谈（Yuki 页）的内容标注为「训犬师口径」，和文献口径分开呈现
