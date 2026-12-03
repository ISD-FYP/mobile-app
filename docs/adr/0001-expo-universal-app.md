# ADR 0001：跨端框架选 Expo（React Native）

状态：已接受（2026-12-02，用户定）
决策人：用户；技术评审由独立 agent 复核过一轮

## 背景

主人端 App 最终形态是装在手机上的产品（midterm deck：「The app is the product」），要跨 iOS 和 Android。12-16 final pre 的演示目标定为浏览器里的手机宽度视图，模拟器和真机是以后的事，通知不是演示重点。本机（Mac，Xcode 27.2 + iOS 26.5 模拟器）有 node、pnpm、Playwright 的 Chromium；没有 Flutter、Android SDK、CocoaPods、watchman。

Corgi 分稿 1.2 提议「App 先做成手机浏览器打开的页面，由中枢自己提供」。

## 决定

用 Expo（React Native）+ TypeScript。一份代码出三个目标：

- iOS、Android：原生 App，最终产品形态
- 网页：react-native-web 渲染成真 DOM。12-16 主演示走这条（`npx expo start --web`），以后导出静态站（`npx expo export --platform web`）可以交给中枢托管

关键组件：expo-router（路由）、AsyncStorage（本机存储）、expo-font（打包 Nunito 和 Fraunces 的 latin 子集）、expo-notifications（原生本地通知，P1）。界面 token 来自 `design-guideline/UI.md`：圆角卡片、cocoa 描边、平涂，中文用系统字体。

## 理由

- 最终产品绕不开原生，直接用跨端框架避免以后重写
- Expo 的网页输出是一等目标（官方文档），浏览器演示不需要妥协
- 本机 Xcode、node 都齐了；SDK 58 起 watchman 不需要，不打真机包不需要 CocoaPods，两个缺的正好都用不上
- 全栈只有 TypeScript 一种语言：规则引擎、内容流水线、问答代理同栈，人和 agent 都好维护
- `expo-notifications` 的本地定时通知开箱即用（模拟器支持），不需要网页方案里的推送中继

## 没选的

- 纯网页（Vite + React）：演示最省、自动化最顺，但「mobile app」最后绕不开原生，提醒要再包一层 Capacitor
- Flutter：本机没装，要 SDK 加 CocoaPods；网页输出是 canvas，没有 DOM，Playwright 和调试麻烦；多一门 Dart。团队以后想用 Dart 的话这条路可行，只是起步慢一两天
- Expo 网页之外的 Capacitor 包壳：不需要了，Expo 本身就是原生

## 后果

正面：一份代码三个目标；通知路线清晰；TS 全栈。

负面和边界（都写进 PRD 的限制）：

- 12-16 演示在本机跑，没有公开链接
- 网页上没有系统通知，提醒是应用内横幅；页面关了在哪个平台都没有推送，推送要 development build 加服务器
- Metro 没有 `import.meta.glob`，内容加载走脚本生成 `cards.json`
- react-native-web 的布局差异（字体、滚动、文本渲染）要在骨架日集中试
- Expo Go 的边界：Android 上 Expo Go 里远程推送不可用，本地通知可用；所用第三方库（AsyncStorage 等）在 Expo Go 支持清单里

## 真机路线（12-16 之后）

打真机包要装 CocoaPods 和 Apple 开发者账号。免费账号签的包 7 天过期；TestFlight 要付费账号（每年 99 美元）。Android 要装 Android Studio 和 SDK。

## 和 Corgi 分工的对应

中枢只提供 `/api` 接口（Corgi 分稿 1.3 的契约不变）。界面不再由中枢提供网页，是装在手机上的 App；网页导出可以交中枢托管，但通知在网页上降级。这条要在组会上对一遍。
