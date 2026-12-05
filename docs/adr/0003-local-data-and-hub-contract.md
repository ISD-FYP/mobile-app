# ADR 0003：本机数据和与中枢的契约

状态：已接受（2026-12-02）

## 背景

独立层（setup、journey、时间表版、知识库、问答）必须不依赖中枢跑。中枢由 Corgi 负责，接口契约在其分稿 1.3（v0 草案，待 Husky、Beagle 确认），数据形状在 1.4。设备测试 P1 到 P4 没结论，中枢尚未开工。

## 决定

数据全部存本机，用 AsyncStorage 上的文档式存储（网页走 localStorage，原生走系统存储）。数据量小（档案一条、事件几百条），不用 SQLite。字段名对齐 Corgi 1.4，方便以后同步。

| 本机键 | 内容 | 对应 Corgi |
| --- | --- | --- |
| `dog` | 狗名（可选）、出生日期、月龄（按日期推算）、体型组、疫苗状态、绝育、到家日期 | `Dog` |
| `routine` | 起床、睡觉、每餐时间 | 无，中枢的 `Dog` 没有这项 |
| `events` | 时间、类型、位置（垫上、垫外）、来源（主人）、所属时段 | `Event` |
| `planState` | 阶段、开放区域、提醒间隔、streak、退回等待期 | `PlanState` |
| `alerts` | 时间、渠道、响应 | `Alert` |
| `journeyProgress` | 每张教案卡的状态 | 无 |
| `settings` | 语言、提醒开关、演示时钟、问答设置 | 无 |
| `chatThreads` | 问答对话和引用 | 无 |

当天的高危时段不落库，每次现算，ID 由日期和类型拼成（如 `2026-12-03:meal-1:window`），记录和提醒靠这个 ID 对应，同步时不需要搬窗口数据。

导出：一个 JSON 文件，顶层 `schemaVersion` 加各表数据；导入时 zod 校验（PROFILE-03）。导出也是以后同步到中枢的底。

## 事件来源和时间戳

- 独立版：来源固定 `owner`，置信度 1，时间戳用设备本地时间
- 中枢版（TODAY-09）：来源可以是热成像、摄像头、秤、喂食机；按 Corgi 1.3 的口径，时间戳一律由中枢在收到时打
- 同步时 `owner` 事件不改语义，设备事件按中枢时间戳为准；`Routine`（作息）要补进中枢的 `Dog` 契约
- 多宠这一版不处理（数据需求分析页的口径）

## 和 Corgi 1.3 接口的对应（TODAY-09 时实现）

2026-12-05：先只接了 `GET /api/today`（每 2 秒轮询），见 `adr/0004`。实时推送在中枢里做成了 SSE 的 `GET /api/live`，代替 `/ws/live`，App 暂时没有用。其余接口等做「手记变成纠错」时再接。

| 接口 | App 用它做什么 |
| --- | --- |
| `GET/PUT /api/dog` | 读、改档案；同步时要带上本机新增的 `routine` |
| `GET /api/today` | 今天的时间线、streak、下一个高危时段 |
| `GET /api/events`、`POST /api/events/{id}/correct` | 事件列表和一键纠错，替换手记 |
| `GET /api/plan`、`POST /api/plan/confirm` | 计划状态和升阶确认 |
| `PUT /api/zones`、`GET/PUT /api/presence`、`POST /api/reward/pause` | 设备页阶段的设置项 |
| `/ws/live` | 实时事件和提醒推送 |

## 后果

- 换设备或清浏览器数据会丢档案，导出导入是备份手段（PROFILE-03）
- localStorage 有容量上限（约 5MB），当前数据量差几个数量级，不是约束；超了再迁 SQLite
- 自报数据的 streak 和设备数据的 streak 语义不同，界面上标签固定区分（TODAY-04）
