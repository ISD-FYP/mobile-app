# mobile-app

ISD FYP（ISDN 4001 Group 7）主人端 App，品牌名 Puppy's Corner。面向新手养狗主人：环境 setup 引导、养狗 journey 路线图、时间表版记录（今日）、知识库查阅、AI 问答；后续接入家里的传感器数据。

- 产品上下文和 specs 见 `docs/`（PRD v0.1、功能清单、信息架构、四份 ADR）
- 界面规范在上级目录 `design-guideline/`：`UI.md` 是 App 的 token 和组件，`DESIGN.md` v5 是 slides 和品牌
- 内容卡格式和审查流程见 `content/README.md`
- 给 agent 的仓库说明见 `CLAUDE.md`

## 跑起来

需要 Node 和 pnpm（本机是 Node 26、pnpm 10）。这台 Windows 团队机器上它们在项目根目录的 `tools/` 里，没有装进系统 PATH，所以每开一个新窗口，先在 `mobile-app/` 里执行一次：

```sh
export PATH="$PWD/../tools/pnpm:$PWD/../tools/node/node-v26.14.0-win-x64:$PATH"
```

```powershell
$env:Path = "$PWD\..\tools\pnpm;$PWD\..\tools\node\node-v26.14.0-win-x64;" + $env:Path
```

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

## 和中枢一起跑（演示）

中枢在 `ISD-FYP/hub`（本机在 `../hub`），只收设备事件、给 App 提供今日数据。App 不依赖它：中枢没开时照常运行，只是没有设备记录。

```bash
cd ../hub && uv run python -m hub serve    # 中枢，http://127.0.0.1:8787
cd ../mobile-app && pnpm dev                # App，终端里显示的地址，默认 http://localhost:8081
cd ../hub && uv run python -m hub simulate  # 发一条模拟的红外事件；今日页两秒内出现「热成像」的记录
```

真的红外检测器（Beagle，`mlx90640` 仓库）接上以后，第三条换成往尿垫上倒一杯温水。

网页版默认找页面所在机器的 8787 端口，所以手机在同一 Wi-Fi 下打开开发服务器的局域网地址也能连上。换地址用环境变量 `EXPO_PUBLIC_HUB_URL`。接口和事件格式见 `../hub/docs/api.md`，App 这边的做法见 `docs/adr/0004-reading-hub-data.md`。

## 目录

| 路径 | 是什么 |
| --- | --- |
| `app/` | expo-router 路由：根布局、四个 tab |
| `src/theme/` | token、文字样式、基础组件（卡片、按钮、胶囊、狗屋卡片、爪印、底栏、图标） |
| `src/i18n/` | 界面文案，zh-CN 和 en |
| `src/domain/` | 数据模型（zod schema）和纯函数，不依赖 React Native |
| `src/data/` | 本机存储、时钟、读中枢（`hub.ts`） |
| `tests/` | `tests/unit`（vitest）和 `tests/e2e`（Playwright） |
| `assets/` | 字体（Nunito、Fraunces，OFL 许可）、图标、小狗吉祥物 |
| `content/` | 知识库和 journey 的内容卡 |
| `docs/` | PRD、功能清单、信息架构、ADR |

状态（2026-12-05）：final pre 改到 12-17，演示是概念验证（红外加 App 为主）。今日页接上了中枢：中枢在线时时间线里有带来源的设备事件，不在线照常独立运行；设备 streak 卡做出来了，演示先不显示（12-05 用户定）。红外检测器还没接进中枢，现在用模拟事件验证。12-03 起：建档、今日、Journey、知识库、Setup、设置和离线问答已接上本机数据，网页可跑。Journey 是左右交替的关卡路径，每块 tile 对应一张教案卡。课程和知识库正文仍待内容审核；云端 GLM、JSON 导入、原生通知和周报还没做。详细进度见 `docs/features.md`。
