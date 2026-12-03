# mobile-app

ISD FYP（ISDN 4001 Group 7）主人端 App，品牌名 Puppy's Corner。面向新手养狗主人：环境 setup 引导、养狗 journey 路线图、时间表版记录（今日）、知识库查阅、AI 问答；后续接入家里的传感器数据。

- 产品上下文和 specs 见 `docs/`（PRD v0.1、功能清单、信息架构、三份 ADR）
- 界面规范在上级目录 `design-guideline/`：`UI.md` 是 App 的 token 和组件，`DESIGN.md` v5 是 slides 和品牌
- 内容卡格式和审查流程见 `content/README.md`
- 给 agent 的仓库说明见 `CLAUDE.md`

## 跑起来

需要 Node 和 pnpm（本机是 Node 26、pnpm 10）。

```bash
pnpm install
pnpm web            # 网页版，默认 http://localhost:8081，会自动开浏览器
pnpm ios            # iOS 模拟器里用 Expo Go 打开
pnpm test           # 单元测试（vitest）
pnpm typecheck      # tsc --noEmit
pnpm lint           # expo lint
pnpm build          # 网页静态包，输出到 dist/
pnpm e2e            # Playwright 冒烟测试，桌面和手机两种视口
```

端到端测试默认用本机的 Chrome（`playwright.config.ts` 里的 `channel: 'chrome'`），因为 Playwright 1.65 要的 Chromium 版本和本机已装的不一致。换到别的机器时先 `pnpm exec playwright install chromium`，再把 `channel` 去掉。

## 目录

| 路径 | 是什么 |
| --- | --- |
| `app/` | expo-router 路由：根布局、四个 tab |
| `src/theme/` | token、文字样式、基础组件（卡片、按钮、胶囊、狗屋卡片、爪印、底栏、图标） |
| `src/i18n/` | 界面文案，zh-CN 和 en |
| `src/domain/` | 数据模型（zod schema），不依赖 React Native |
| `src/data/` | 本机存储、时钟 |
| `tests/` | `tests/unit`（vitest）和 `tests/e2e`（Playwright） |
| `assets/` | 字体（Nunito、Fraunces，OFL 许可）、图标、小狗吉祥物 |
| `content/` | 知识库和 journey 的内容卡 |
| `docs/` | PRD、功能清单、信息架构、ADR |

状态（2026-12-03）：骨架已搭好，网页和 iOS 模拟器都能跑。今日页现在是样例数据，建档、时间表、知识库、Journey 依次接入。12-16 final pre 的演示范围是功能清单里的全部 P0。
