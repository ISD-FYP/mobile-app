# Mobile App（主人端）仓库上下文

ISD FYP（ISDN 4001 Group 7）主人端 App 的仓库，品牌名 Puppy's Corner。项目整体背景、Notion 权限规则、文风规则在上级目录 `../CLAUDE.md`，在这个目录开 session 会自动带上，不用复制。

## 这个 App 是什么

面向新手养狗主人的辅导 App：Setup 引导、Journey 路线图、时间表版记录（今日）、知识库、AI 问答。定位是「四方案对比」里 A 到 K 共用的底座，不预设方案；设备功能等中枢和传感器。

分层：全部功能不依赖中枢独立跑。中枢接入后，今日、记录、提醒从设备数据来，手记变成纠错（接口对应见 `docs/adr/0003`）。2026-12-05 做了最小的一版：中枢在线时今日页读 `GET /api/today`，时间线里显示设备事件并标来源，另有设备 streak 卡（演示先不显示，开关是 `src/domain/hub.ts` 的 `SHOW_DEVICE_STREAK`）；不在线照常独立跑（`docs/adr/0004`）。中枢仓库是 `ISD-FYP/hub`，本机在 `../hub`。

时间线：2026-12-17 final pre 交 P0 演示（原定 12-16，12-05 用户改；演示是概念验证，红外加 App 为主，见 PRD 第 3 节），2027-04 final presentation。

## 技术栈

Expo SDK 58（React Native 0.88、React 19.3）+ TypeScript，细节见 `docs/adr/0001`。一份代码出 iOS、Android、网页；12-17 主演示走浏览器里的手机宽度视图，模拟器用 Expo Go。

- 路由 expo-router，目录 `app/`
- 存储 AsyncStorage 2.2.0 上的文档式存储（`src/data/store.ts`），一个 key 一份 JSON，进出都用 zod 校验
- 中枢：`src/data/hub.ts` 每 2 秒读一次 `GET /api/today`，结果不落库；`src/domain/hub.ts` 是纯函数（校验、筛选），单测在这里。这是 App 里唯一的网络请求，只发往局域网里的中枢
- 界面 token 在 `src/theme/tokens.ts`，色值的来源是 `../design-guideline/UI.md`。组件不写死颜色
- 字体：Nunito 400/700/800 和 Fraunces 700/900 的 TTF 在 `assets/fonts/`，用 expo-font 的「一个字体族多个字面」写法在 `app/_layout.tsx` 里注册；中文走系统字体
- 双语：`src/i18n/`，zh-CN 是源字典，en 必须有同样的 key（有单测盯着）
- 界限：`src/domain/` 不碰 React Native 和 IO，单测都在这里

依赖版本以 SDK 为准：新加原生相关的包用 `pnpm exec expo install <包名>`，不要手填注册表上的最新版。

## 命令

都在本目录下跑。Windows 团队机器上 Node 和 pnpm 在 `../tools/` 里，不在 PATH 里，每开一个窗口先加一次（Git Bash）：`export PATH="$PWD/../tools/pnpm:$PWD/../tools/node/node-v26.14.0-win-x64:$PATH"`。

```bash
pnpm install
pnpm web          # 网页版，会自动开浏览器
pnpm ios          # iOS 模拟器里的 Expo Go
pnpm test         # vitest，tests/unit
pnpm typecheck    # tsc --noEmit
pnpm lint         # expo lint
pnpm build        # expo export --platform web，输出 dist/
pnpm e2e          # Playwright，tests/e2e，桌面和手机两种视口
```

提交前跑 `typecheck`、`lint`、`test`、`build`。

和中枢一起跑（演示）：

```bash
cd ../hub && uv run python -m hub serve   # 中枢，http://127.0.0.1:8787
cd ../mobile-app && pnpm dev               # App 开发服务器，终端里显示的地址，默认 http://localhost:8081
cd ../hub && uv run python -m hub simulate # 发一条模拟的红外事件，今日页两秒内出现「热成像」的记录
```

网页版默认找页面所在机器的 8787 端口；换地址用环境变量 `EXPO_PUBLIC_HUB_URL`。冒烟测试里中枢由测试应答，不依赖有没有开着。

## 做到哪了

2026-12-03：主要 P0 页面已接上本机数据。建档、今日的时间表和一键记录、提醒横幅、演示时钟、Journey、知识库、Setup、设置与导出都能走通；问答是离线固定问答和本机搜索。Journey 用左右交替的 tile 路径，一个 tile 一张教案卡，完成后盖爪印。

87 个单测、桌面和手机视口的 6 个冒烟测试通过，完整页面走查无控制台报错。课程和知识库正文仍是草稿，状态见 `docs/features.md`。还没做：云端 GLM、JSON 导入、原生通知、周报、异常分流和全部页面的模拟器复验。

2026-12-05（Windows 团队机器）：今日页接上中枢（TODAY-09 最小版）。中枢在线时显示「设备已连接」、带来源胶囊的设备事件和设备 streak 卡，停掉中枢后回到「未接传感器」。100 个单测、12 个冒烟测试通过。红外检测器（Beagle）还没接进中枢，现在用 `hub simulate` 和视觉管线的输出验证。同一天稍后 Beagle 用回放发来一条，今日页显示了；接真模块现场倒温水的那一遍还没跑。用户定：演示先不显示设备 streak 卡（`SHOW_DEVICE_STREAK` 关着），`feat/hub-today-09` 先不并进 main、不开 PR，12-17 的演示就用这个分支。

## 踩过的坑

- AsyncStorage 只能用 2.2.0（SDK 58 内置的版本）。3.x 要一个 Expo Go 里没有的原生模块，报 `Native module is null, cannot access legacy storage`。网页测试发现不了这个问题，上模拟器才暴露。
- SDK 58 的底栏组件拿到的属性是 `state`、`navigateToTab`、`insets`，没有 `navigation`。类型从 `expo-router/build/layouts/Tabs` 导入，主入口不导出它。
- 网页端不会把 `accessibilityState` 转成 aria 属性，要直接写 `aria-selected`、`aria-checked`。
- RN 0.88 的 `react-native` 包不再导出 `useState`，从 `react` 导入。
- 给 react-native-svg 的组件传 `accessibilityElementsHidden` 会透传到 DOM 并报错，开发环境的报错浮层会盖住底栏。
- 沙盒里 `expo start --ios` 会在探测模拟器界面时失败（它用 AppleScript）。绕法：`xcrun simctl boot <udid>`，再 `xcrun simctl openurl <udid> "exp://127.0.0.1:8091?__expo_disable_fab=1&__expo_disable_auto_launch=1&__expo_disable_onboarding=1"`，截图用 `xcrun simctl io <udid> screenshot`。Expo Go 已经装在 iPhone 17 Pro 模拟器里。
- 起开发服务器不要带 `CI=1`（会关掉文件监听），也不要带 `--web`（会自动开浏览器）。
- 从 `/` 进入时（首页重定向到 `/today`），页面里会多一份 `inert` 的今日页副本。按角色查不受影响；用 `getByText` 要加 `filter({ visible: true })`。
- Windows 上把服务放到后台跑：PowerShell `Start-Process cmd.exe /c "… > 日志 2>&1"`，不要给 Start-Process 加 `-RedirectStandard*`，否则启动它的终端会一直等到服务退出。
- `dist/`、`.expo/`、`expo-env.d.ts`、`test-results/` 都已 gitignore。

## 红线

- 训练内容只用奖励式方法，不出惩罚类建议（AVSAB；Corgi 分稿 1.8）
- 视频与原始数据不出家门
- AI 问答是唯一的云例外：只发问题文本和去身份档案摘要，经本地代理，默认智谱 GLM（`docs/adr/0002`；团队口径待组会确认）
- 中枢只在局域网里跑，App 只读不写，不上传；中枢和 App 都不放公网
- 不需要账号

## 还没定的

- 升阶门槛等四个「团队设定」参数的值（`docs/prd.md` 第 10 节）
- 设备 streak 的口径（`docs/adr/0004`）
- 12-17 之后的托管位置（静态托管加代理；仓库计划 private）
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
- 内容卡在 `content/`，审查流程见 `content/README.md`。Journey 卡目前都是 `draft`；知识库由 `scripts/import-guide.mjs` 生成 `src/content/generated/kb.json`。演示构建会装入草稿供界面走查，正文仍需用户和团队过审
- `main` 和 `feat/v0.1-basics` 已同步
- GitHub 远端是私有仓库 <https://github.com/ISD-FYP/mobile-app>，main 已推送；Notion 任务页还没补仓库链接，写入前先拿到用户批准
