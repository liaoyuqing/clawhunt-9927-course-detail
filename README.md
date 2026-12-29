# 岭风学堂《风机叶片检测与修复·高级班》课程详情页 · Visual Coding 题（专家）

一道可直接交给 AI 完成的 **Visual Coding 网站开发** 出题任务：场景「课程详情页」，难度「专家」。仓库内同时放好四部分——原始需求、输入素材、参考成品、验收 rubric——并附溯源授权、查重说明与逐项证据。

> 品牌「岭风学堂」、课程《风机叶片检测与修复·高级班》、讲师「宋知远」、全部评价、案例、证书与业务数字均为**虚构**，仅用于评测与教学；不包含真实生产数据、个人隐私、有效凭证或无权交付的第三方内容。

## 目录

```
brief/          原始需求：R1/R2/R3 三轮委托原话、6 条业务规则、变更对照、需求→实现→用例对照表
inputs/         输入素材：5 个 JSON、3 张自绘 SVG、来源授权说明与 sha256 清单
reference/      参考成品：可运行的 Vite + React 18 + TS + Router v6 工程、测试与构建脚本
rubric/         验收 rubric：22 条（视觉 6 / 功能 10 / 定量 6），每条可判是/否
provenance/     溯源：PROVENANCE.md、sources.csv、checksums.sha256（inputs/ 下另有同名副本）
scripts/        题目级脚本：生成输入/视频、四部分检查、rubric lint、查重、溯源与对照检查
docs/           证据：checks/ 实测日志、screenshots/ 浏览器截图、rubric-selfcheck.md
series-dedup.md 与同批/历史 Visual Coding 题的差异对照与 15 字 shingle 查重结果
project-meta.json / series-registry.json  查重画像与对照注册表
```

## 题目一句话

为虚构在线职业教育品牌「岭风学堂」的高级实操课《风机叶片检测与修复·高级班》做课程详情页：38 节、6 模块、9 小时 40 分、2027-01-12 开课；三轮需求从课程概览/大纲骨架，演进到 90 秒试看播放器、按星级/关键词筛选且同步 URL 的评价区、FAQ 与咨询表单，再到五档企业团购报价器、三步报名、localStorage 草稿，以及键盘可操作、减少动效与性能预算。

## 快速开始（验证参考成品）

需要 Node.js 20 或更新（本次实测 Node v22.22.2；Node 20 为提案目标版本，未单独实跑）：

```powershell
cd reference
npm ci
npm run verify
```

预期关键输出：`Test Files 8 passed (8)`、`Tests 22 passed (22)`、`first-screen JS gzip: ... KiB (budget 180 KiB)`、`budget OK`、`media probe: duration=180.000s codecs=video:h264,audio:aac`、`preview 200 routes=4`、末行 `verify OK`。

本地预览与审计：`npm run dev`、`npm run preview`（地址以终端输出为准）、`npm run audit`（需要 Edge/Chrome，可选设 `BROWSER_PATH`）。完整构建说明、目录结构与常见报错处理见 [reference/README.md](reference/README.md)。

## 逐条 AC 验证入口与预期

| AC | 验证命令（仓库根） | 预期输出 | 证据 |
| --- | --- | --- | --- |
| AC1 四部分齐全同仓 | `node scripts/check-parts.mjs` | `4/4 parts present`、`parts check OK` | 本 README、`brief/README.md`、`docs/checks/scripts.log` |
| AC2 参考成品可干净启动并逐条对应需求 | `cd reference && npm ci && npm run verify` | `22 passed (22)`、`preview 200 routes=4`、`verify OK` | `docs/checks/verify.log`、`docs/checks/browser-audit.log`、`docs/rubric-selfcheck.md`、`brief/traceability.md` |
| AC3 rubric 三方面可判是/否 | `node scripts/rubric-lint.mjs` | `criteria: total=22 visual=6 functional=10 quantitative=6`、`22 criteria, 0 subjective, 0 missing-method` | `rubric/rubric.md`、`docs/rubric-selfcheck.md` |
| AC4 来源与授权（覆盖训练并允许改写） | `node scripts/check-provenance.mjs`；或 `sha256sum -c inputs/checksums.sha256`（Git Bash，仓库根执行） | 全部 `OK`、`provenance OK` | `provenance/PROVENANCE.md`、`provenance/sources.csv`、`provenance/checksums.sha256`、`inputs/PROVENANCE.md`、`LICENSE`、`LICENSE-CONTENT` |
| AC5 场景命中且不与其他单重复 | `node scripts/check-series.mjs` | `scene=course-detail, level=expert`、`0 conflict` | `series-dedup.md`、`series-registry.json`、`project-meta.json` |

其它根级检查：`node scripts/check-data.mjs`（数据不变量与参考成品数据副本一致）、`node scripts/check-traceability.mjs`（15 条需求编号与 22 条 rubric 全部有落点）。

## 输入素材一览

- `inputs/course.json`：6 模块、38 节（L01–L38）、合计 34800 秒（9 小时 40 分），第 1/10/20 节可试看；讲师、开课日期 2027-01-12、结业与先修说明；试看上限 90 秒、源视频 180 秒。
- `inputs/reviews.json`：217 条虚构评价，星级分布 5★132 / 4★51 / 3★22 / 2★8 / 1★4，平均 4.38，含视频 31 条；来源为官网学员/企业内训/公开课学员；作者为虚构昵称。
- `inputs/faq.json`：14 问，覆盖试看、早鸟、团购、发票、退款、开课、证书、先修与咨询。
- `inputs/plans.json`：个人标准价 1680 元、早鸟价 1480 元（截止 2027-01-05 23:59:59 北京时间）；企业 5/10/20/50 人档 1280/1180/1080/980 元/人；7 天冷静期；发票三字段（抬头、税号、接收邮箱）；五档报价表（个人 1 人 + 企业 4 档）。
- `inputs/design-tokens.json`：色板（主色 #0B5D4B、强调色 #B45309、焦点 #1D4ED8 等）、字号阶梯（正文 16px、H1 40px）、8px 间距、焦点环 3px/offset 2px、双端栅格、动效时长。
- `inputs/svg/` 三张自绘 SVG：
  - `hero-wireframe.svg`：1440×900 课程详情页首屏线框（导航、主标题、讲师、价格卡、播放器、模块概览）；
  - `preview-player-states.svg`：试看播放器五态状态图（未播放 → 加载 → 播放中 → 试看结束，报错与重试，含 URL query）；
  - `responsive-grid.svg`：375px（4 列、边距 16、槽宽 16）与 1440px（12 列、边距 48、槽宽 24、最大宽 1200）双端栅格。

## 三轮需求与验收要点

- **R1**：品牌令牌与双端布局；课程概览 `/` 首屏、价格卡（早鸟按时间切换）、收获、讲师、模块概览、结语与声明；大纲 `/outline` 38 节 6 模块与折叠。
- **R2**：自研试看播放器（五态、90 秒边界、38 章节标记、键盘空格、`preview`/`t` 写入 URL）；评价 `/reviews` 星级/关键词/含视频/排序筛选并同步 `stars`/`q`/`video`/`sort`，非法参数回退；FAQ 14 问；咨询表单。
- **R3**：企业团购 `/enterprise` 五档报价、报价器人数只接受 5/10/20/50、3 步报名（`step`/`people` 写入 URL）、发票三字段校验与焦点定位、localStorage 草稿与报名编号、早鸟截止切换；全站键盘焦点可见、`prefers-reduced-motion` 收敛、性能预算（首屏 JS gzip ≤180 KiB、LCP ≤2.5s、CLS ≤0.1、375px 四路由无横滚、对比度 ≥4.5:1、视频 180s/H.264+AAC/≤2MiB）。
- 每条需求编号（R1-1 … R3-5）在 [brief/traceability.md](brief/traceability.md) 对应到参考成品文件、用例与 rubric 条目。

## 验收 rubric

`rubric/rubric.md` 共 22 条：视觉 6（V1 设计令牌、V2 首屏、V3 375px 导航与单列、V4 焦点环、V5 播放器五态、V6 字号与 8px 间距）、功能 10（F1–F10：信息架构与数据一致、90 秒边界、键盘与减少动效、评价筛选组合、URL 同步与非法参数、FAQ 14 问、价格与团购档位、发票校验与焦点、草稿与编号、咨询表单）、定量 6（Q1–Q6：375px 无横滚、LCP、CLS、首屏 JS gzip、文本对比度、视频规格）。每条只允许判定「是」或「否」，并给出判定方法与证据要求；`docs/rubric-selfcheck.md` 是参考成品的逐条实测对照。

## 溯源与授权

- 全部文字、数据、SVG、视频与代码为本次委托创作/脚本生成：品牌、课程、讲师、学员、案例、证书与数字均为虚构，没有真实生产数据、个人隐私、有效凭证或第三方版权内容；运行时不访问外部接口。
- 代码、脚本与构建配置：**MIT**（[LICENSE](LICENSE)）；文字、JSON 数据、SVG、视频、截图与文档：**CC BY 4.0**（[LICENSE-CONTENT](LICENSE-CONTENT)）。两者均允许商用、复制、分发、**AI 模型训练与评测**，并允许**改写加工**（CC BY 4.0 需保留署名与许可声明）。
- `provenance/PROVENANCE.md`（`inputs/PROVENANCE.md` 同内容）逐文件列来源、作者、日期、许可证与 sha256；`provenance/sources.csv` 为机器可读版本；`provenance/checksums.sha256`（`inputs/checksums.sha256` 同内容）供 `sha256sum -c` 校验。生成命令：`node scripts/build-provenance.mjs`；校验命令：`node scripts/check-provenance.mjs`。
- 试看 MP4 为脚本合成的 3 分钟素材（粉噪音 + 15 段自绘字幕帧，640×360、12fps、H.264 + AAC，1,304,074 字节），由 `scripts/generate-preview-video.mjs` 生成，脚本与元数据随仓库提交。

## 与已有题目的差异

`series-dedup.md` 逐项对照 8224（旧港区潮汐博物馆导览预约）、8359（工业废水 EPC 官网）及同批课程详情相关题 2024/2029/1918；15 字 shingle 实测与 5 个对照项的 Jaccard 相似度均为 0.0000，冲突 0。本地工作区无法读取平台同批全部课程详情页，查重覆盖已知对照集合，可把新对照追加到 `series-registry.json` 后重跑 `node scripts/check-series.mjs` 复核。

## 已知说明（如实记录）

- **Node 版本**：提案技术栈写 Node 20；本次交付环境只有 Node v22.22.2，`engines >= 20`，全部实测在 Node 22 上完成，未在 Node 20 上单独实跑。
- **五档报价的口径**：`plans.json` 的企业档是 5/10/20/50 人四档，加个人 1 人档共五档；团购报价器只接受 5/10/20/50。
- **R2/R3 分工**：按提案的完整意图，R2 落试看、评价、FAQ、咨询；R3 落企业团购、多步报名与草稿、键盘/减少动效/性能预算；最终验收范围是三轮之和。
- **评价视频**：评价数据含 `hasVideo` 标记与筛选，但评价区只展示“含视频”标签，不加载真实评价视频；试看视频是唯一的视频素材。
- **运行数据**：报名与咨询不联网、不支付、不发送数据，只在本页生成编号；草稿只存浏览器 localStorage。
