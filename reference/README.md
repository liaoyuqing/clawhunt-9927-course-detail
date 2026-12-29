# reference/ · 参考成品（可运行完整代码 + 构建说明）

《风机叶片检测与修复·高级班》课程详情页的参考实现：**Vite + React 18 + TypeScript + React Router v6**，四个路由（课程概览 `/`、课程大纲 `/outline`、学员评价 `/reviews`、企业团购 `/enterprise`），数据全部来自本地 JSON，无后端、无账号、无运行时外网请求。品牌、课程、讲师、评价与业务数字均为虚构。

## 1. 运行环境

- Node.js 20 或更新（`package.json` 的 `engines` 为 `>=20`）；npm 10 或更新。
- **实测版本**：Node v22.22.2 / npm 11.12.1（交付环境没有 Node 20；Node 20 是提案目标版本，本次未在 Node 20 上单独实跑）。
- 安装使用仓库内已提交的 `package-lock.json`；依赖从 npm 源安装，运行时不访问外网。
- 可选工具：`ffprobe` 用于媒体规格复核；Microsoft Edge 或 Chrome 用于浏览器审计（`npm run audit`）。两者缺失时 `npm run verify` 仍可运行（媒体段退回读取已提交的 `preview-meta.json`，审计只在 `npm run audit` 时运行）。

## 2. 安装与命令

在 `reference/` 目录执行：

```powershell
npm ci
npm run verify
npm run dev
npm run preview
npm run build
npm run test
npm run typecheck
npm run budget
npm run audit
```

- `npm run dev` / `npm run preview` 启动后，访问地址以终端输出为准（默认端口由 Vite 提示）。
- 需要指定可选工具路径时，在 PowerShell 中设置：

```powershell
$env:FFPROBE_PATH = "C:\path\to\ffprobe.exe"
$env:BROWSER_PATH = "C:\path\to\msedge.exe"
```

- 重新生成 3 分钟试看视频（一般不需要，产物已提交）：在仓库根目录执行 `node scripts/generate-preview-video.mjs`，需要 `FFMPEG_PATH` 或 PATH 中可用的 ffmpeg（含 libx264 与 aac），中文字体默认取 Windows 的微软雅黑/黑体，可用 `PREVIEW_FONT` 覆盖。

## 3. `npm run verify` 做了什么与预期输出

`npm run verify` 调 `scripts/verify.mjs`，依次执行六段；任一段非零退出即整体失败：

| 段 | 内容 | 预期输出 |
| --- | --- | --- |
| 1/6 | `tsc --noEmit` 类型检查 | `EXIT=0` |
| 2/6 | `vite build` 生产构建 | `built in ...s`、`EXIT=0` |
| 3/6 | `vitest run` 22 条测试 | `Test Files 8 passed (8)`、`Tests 22 passed (22)`、`EXIT=0` |
| 4/6 | 首屏 JS/CSS gzip 体积 | `first-screen JS gzip: ... KiB (budget 180 KiB)`、`budget OK` |
| 5/6 | 试看视频规格（ffprobe 或 meta） | `media probe: duration=180.000s codecs=video:h264,audio:aac`、`media OK ...` |
| 6/6 | preview 冒烟：四路由、入口 JS、视频 | 四行 `smoke route ... status=200 OK`、`smoke video status=206 type=video/mp4 OK`、`preview 200 routes=4` |

全部通过时末行输出：`verify OK: tsc + build + 22 tests + budget + media + preview smoke (4 routes)`。

`npm run audit`（可选）启动同一份预览构建，用 Puppeteer + Edge/Chrome 在 1440×900 与 375×812 下实测设计令牌、首屏、焦点环、真实播放 90 秒边界、URL 恢复、发票校验焦点、减少动效、LCP/CLS、对比度与四路由无横滚，并把日志写到仓库根 `docs/checks/browser-audit.log`、截图写到 `docs/screenshots/`。

## 4. 常见报错与处理

1. **`npm ci` 报 `EUSAGE` 或 `Invalid: lock file's ... does not satisfy ...`**：`package-lock.json` 与 `package.json` 不一致，或本机 npm 与生成锁文件的版本差异导致。处理：在 `reference/` 执行 `npm install` 重新生成锁文件（选择可访问的 npm 源），再执行 `npm ci`。
2. **启动或构建时报 `SyntaxError`、`Unsupported engine`、`structuredClone is not defined`**：多为 Node 版本低于 20。执行 `node --version` 确认，安装 Node 20 LTS 或更新版本后删除 `node_modules` 重新 `npm ci`。
3. **`npm run preview` 报端口被占用**：换端口 `npm run preview -- --port 4174`，或结束占用端口的进程；`npm run verify` 的冒烟自动选择空闲端口，不受影响。
4. **`npm run audit` 报“未找到 Edge/Chrome”**：设置 `BROWSER_PATH` 指向本机 Chromium 内核浏览器的可执行文件（Edge/Chrome 均可）。

## 5. 目录结构

```
reference/
  index.html                 入口 HTML
  package.json / package-lock.json
  tsconfig.json / vite.config.ts
  public/
    favicon.svg
    media/preview-3min.mp4   180 秒试看源视频（自制粉噪音 + 字幕帧，1,304,074 字节）
    media/preview-meta.json  时长/编码/大小/sha256 元数据
    media/preview-poster.svg 自绘海报
  scripts/
    verify.mjs               六段验证编排
    check-budget.mjs         index.html 直接引用 JS 的 gzip 预算
    check-media.mjs          ffprobe 或 meta 的媒体规格校验
    smoke-preview.mjs        启动 preview 并检查四路由/入口 JS/视频
    check-browser-audit.mjs  Puppeteer + Edge/Chrome 实测与截图
  src/
    main.tsx / App.tsx / theme.ts / styles/app.css
    data/                    inputs/*.json 的应用内副本（逐字节一致，根脚本校验）
    lib/                     course / player / pricing / reviews / invoice / draft / enrollment / format
    components/              SiteHeader / SiteFooter / StarRating / PriceCard / PricingTable / Faq / ConsultForm / PreviewPlayer
    routes/                  OverviewPage / OutlinePage / ReviewsPage / EnterprisePage
    test/setup.ts
    **/*.test.ts(x)          22 条 Vitest 用例（8 个文件）
```

## 6. 关键行为与实现约定（供 rubric 对照）

- **试看状态机**（`src/lib/player.ts` + `components/PreviewPlayer.tsx`）：五态 `idle/loading/playing/ended/error` 写在播放器根节点的 `data-state`；`preview` 写入 URL query（`ended` 附带 `t=90`）；到达或拖动超过 90 秒时暂停、钳制 `currentTime=90` 并进入 `ended`；error 态带重试；`ended` 态可“重看试看片段”（只重看前 90 秒）。刷新页面时 `ended`/`error` 原样恢复，`playing`/`loading` 因浏览器不能自动续播回落为 `idle` 并保留 `t`；非法值回落 `idle`。
- **章节标记**：`buildChapterMarkers()` 把 38 节各自的起始秒数按 `总时长 34800 秒 → 源视频 180 秒` 等比映射，渲染 38 个刻度，并随 `currentTime` 更新当前章节（90 秒对应 L19，92 秒进入 L20）。
- **评价筛选**（`src/lib/reviews.ts`）：`stars`（1–5，非法忽略）、`q`（标题/正文/作者/标签，忽略大小写，≤60 字）、`video`（1/true）、`sort`（`highest`，其他回落 `newest`）；筛选写入 URL query，刷新/直达/前进后退可恢复。
- **价格**（`src/lib/pricing.ts`）：个人早鸟 148000 分 / 标准 168000 分，截止 `2027-01-05T23:59:59+08:00`（`<=` 截止时刻算早鸟）；企业档只接受 5/10/20/50，单价 128000/118000/108000/98000 分；其他人数返回字段级错误「可选人数为 5、10、20、50」且不生成报价。
- **发票校验**（`src/lib/invoice.ts`）：抬头去空格后 2–60 字符；税号去空格转大写后匹配 15/18/20 位 `[A-Z0-9]`；邮箱格式；错误按 抬头→税号→邮箱 顺序定位焦点。
- **草稿与编号**（`src/lib/draft.ts`、`enrollment.ts`）：localStorage 键 `lingfeng.9927.enrollment-draft.v1`，结构为 `{people, invoice:{title,taxId,email}}`；成功后清除；报名编号与咨询受理编号均为「前缀 ``LF-``/``ZX-`` + 8 位日期 + ``-`` + 4 位大写字母或数字」，日期按 Asia/Shanghai。
- **报名步骤**：`step=1|2|3` 与 `people=5|10|20|50` 写入 URL query；每步标题可获得焦点，校验失败把焦点移到首个错误字段。
- **无障碍与动效**：`:focus-visible` 用 3px `#1D4ED8`、offset 2px；`@media (prefers-reduced-motion: reduce)` 把动画/过渡压到 0.01ms、关闭平滑滚动；CSS 变量来自 `src/theme.ts` 读取的 `design-tokens.json`，并在挂载前写到根元素。

## 7. 测试清单（22 条，8 个文件）

- `src/lib/pricing.test.ts`（4）：早鸟截止前/时刻/后 1ms 切换、团购档位总价、非档位人数拒绝、合法人数判断。
- `src/lib/player.test.ts`（3）：90 秒钳制与越界判断、URL 解析（ended/error 恢复、非法值回退）、章节标记映射与当前章节。
- `src/lib/reviews.test.ts`（3）：星级/视频/关键词组合计数、排序与 URL 解析回退、汇总由数据计算（4.38 / 217 / 31）。
- `src/lib/invoice.test.ts`（2）：合法税号（15/18/20 位）与非法字段错误、首错字段顺序。
- `src/lib/draft.test.ts`（2）：草稿存取/损坏数据回退、编号格式与北京时间日期。
- `src/components/PreviewPlayer.test.tsx`（3）：38 章节标记与 ended 直达、播放/暂停按钮 aria-pressed、timeupdate 越过 90 秒钳制并写 URL。
- `src/App.test.tsx`（3）：四路由与大纲 38 节、评价筛选组合与 URL 同步、FAQ 14 问与咨询表单校验/受理编号。
- `src/components/EnterprisePage.test.tsx`（2）：报价器合法/非法人数、发票校验首错焦点、草稿恢复与提交编号。

## 8. 证据位置（仓库根目录）

- `docs/checks/verify.log`：`npm run verify` 的真实输出；
- `docs/checks/browser-audit.log`：浏览器实测逐项；
- `docs/checks/media.log`：ffprobe 实测；
- `docs/checks/scripts.log`：根级脚本输出；
- `docs/screenshots/`：1440/375 各路由与播放器/焦点/报错状态截图；
- `docs/rubric-selfcheck.md`：22 条 rubric 与参考成品的逐条实测对照。
