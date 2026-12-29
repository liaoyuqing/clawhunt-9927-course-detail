# 参考成品 rubric 自检对照（22 条）

本文件把 `rubric/rubric.md` 的 22 条逐项对照 `reference/` 参考成品的真实实测结果。所有数值来自 `docs/checks/verify.log`、`docs/checks/browser-audit.log`、`docs/checks/media.log` 与 Vitest 输出，不是手写估计。

- 实测环境：Windows、Node v22.22.2（无 Node 20 可用，`engines` 声明 `>=20`）、npm 11.12.1、Microsoft Edge headless（由环境变量 `BROWSER_PATH` 指定）。
- 复跑命令：`cd reference && npm ci && npm run verify`（typecheck、build、22 条 Vitest、预算、视频规格、preview 冒烟，**EXIT=0**）；`npm run audit`（Puppeteer + Edge，1440×900 与 375×812，**EXIT=0，RESULT: PASS failures=0 checks=22**）。
- 浏览器读数说明：LCP/CLS 取自无网络节流的本地 preview 构建，LCP 在滚到底再回顶后取最大值；这台机器上的无头 Edge 偶发在已结束的视频页再次截图/查询时挂起，因此 `player-ended-url-1440.png` 保留第一次完整跑出的截图，后续运行用同一 URL 还原检查（`F2 ended URL restore` PASS）而不重复截图。这不影响该条判定的数值与状态结论。

| 条目 | 自检结论 | 实测值（日志原文或精确摘要） | 证据文件 |
| --- | --- | --- | --- |
| V1 设计令牌与品牌色 | PASS | `primaryBg=rgb(11, 93, 75)`、`brandMarkBg=rgb(11, 93, 75)`、`accentText=rgb(180, 83, 9)`、`eyebrowBg=rgb(228, 241, 236)` | `docs/checks/browser-audit.log`（V1 行）、`docs/screenshots/overview-1440.png` |
| V2 1440×900 首屏关键信息 | PASS | `title.bottom=218.6`、`instructor.bottom=400.3`、`start.bottom=441.9`、`price.bottom=212.4`、`cta.bottom=515.5`，均 ≤ 900 | `docs/checks/browser-audit.log`（V2 行）、`docs/screenshots/overview-1440.png` |
| V3 375px 导航与单列布局 | PASS | 四个导航入口：`课程概览 72x44@16-88`、`课程大纲 72x44@96-168`、`学员评价 72x44@176-248`、`企业团购 72x44@256-328`，高度 44px、右边界 ≤ 375；375px 四路由无横滚见 Q1 | `docs/checks/browser-audit.log`（V3 行）、`docs/screenshots/overview-375.png`、`outline-375.png`、`reviews-375.png`、`enterprise-375.png` |
| V4 键盘焦点可见 | PASS | 首个 Tab 命中跳转链接 `A 跳到主要内容`：`outlineWidth=3px`、`outlineColor=rgb(29, 78, 216)`、`outlineOffset=2px`、`outlineStyle=solid` | `docs/checks/browser-audit.log`（V4 行）、`docs/screenshots/focus-ring-1440.png` |
| V5 试看播放器五态可区分 | PASS | 初始 `data-state=idle`；真实播放后 `state=playing`；到 90 秒 `state=ended` 且文案含「试看结束，购买后解锁全部 38 节」；直达 `?preview=ended` 得 `state=ended`；`loading`/`error` 与重试按钮由组件测试覆盖（`?preview=error` 直达渲染报错态与重试按钮） | `docs/checks/browser-audit.log`（播放/ended 行）、`docs/screenshots/player-idle-1440.png`、`player-ended-real-1440.png`、`player-ended-url-1440.png`、`reference/src/components/PreviewPlayer.test.tsx`（3 条 Vitest） |
| V6 字号层级与 8px 间距 | PASS | `h1=48px`、`body=16px`、`lineHeight=25.6px`、`cardPadding=24/24px`（24 为 8 的倍数） | `docs/checks/browser-audit.log`（V6 行）、`docs/screenshots/overview-1440.png` |
| F1 信息架构与数据一致性 | PASS | 四路由 `/`、`/outline`、`/reviews`、`/enterprise` 均 `status=200`；大纲 `lessons=38`、`summary=共 38 节 · 6 个模块 · 9 小时 40 分（34800 秒）`、`openFirst=true`；真实播放时 `ticks=38`；导航 `aria-current` 由 Vitest 断言 | `docs/checks/verify.log`（smoke 四路由行）、`docs/checks/browser-audit.log`（F1 行）、`docs/screenshots/outline-1440.png`、`reference/src/App.test.tsx` |
| F2 试看 90 秒边界 | PASS | 真实播放跳至 88.8 秒后：`currentTime=90.00s`、`paused=true`、`state=ended`、`search=?preview=ended&t=90`、`ticks=38`，文案含结束提示；直达 `?preview=ended`：`state=ended`、`time=01:30 / 03:00`、`disabled=true`、`ticks=38`；拖动超过 90 秒钳制由 `player.test.ts` 与组件测试覆盖 | `docs/checks/browser-audit.log`（F2 两行）、`docs/screenshots/player-ended-real-1440.png`、`player-ended-url-1440.png`、`reference/src/lib/player.test.ts`（3 条）、`reference/src/components/PreviewPlayer.test.tsx` |
| F3 键盘操作与减少动效 | PASS | `prefers-reduced-motion: reduce` 下 `transitionDurations=[0.00001]`、`scrollBehavior=auto`；空格键与按钮切换播放/暂停、`aria-pressed` 与 `data-state=playing` 同步由 `PreviewPlayer.test.tsx` 覆盖 | `docs/checks/browser-audit.log`（F3 行）、`docs/screenshots/focus-ring-1440.png`、`reference/src/components/PreviewPlayer.test.tsx` |
| F4 评价筛选组合正确 | PASS | 浏览器直达 `stars=4&video=1&sort=highest`：`count=共 9 条`、`cards=9`、`videoChecked=true`、`sort=highest`；Vitest 断言：全部 217、1 星 4、含视频 31、关键词「答疑」75、「答疑」+5 星 56、4 星+含视频 9、5 星+含视频 15、5 星 132、关键词「海上」89、「修补」92（见 `reviews.test.ts` 与数据实测） | `docs/checks/browser-audit.log`（F4 行）、`docs/screenshots/reviews-1440.png`、`reviews-filtered-1440.png`、`reference/src/lib/reviews.test.ts` |
| F5 评价筛选 URL 同步与非法回退 | PASS | Vitest：`/reviews?stars=9&video=maybe&sort=hot` 回退默认显示「共 217 条」；选 5 星 + 输入「答疑」后计数 56 且地址栏含 `stars=5` 与 `q=`；卸载后以 URL 重新渲染恢复 9 条与 `video=1`、`sort=highest`；空结果清除筛选后 query 为空、回到 217 条 | `reference/src/App.test.tsx`（评价页用例）、`reference/src/lib/reviews.test.ts`、`docs/checks/verify.log`（22 passed） |
| F6 FAQ 14 问可展开收起 | PASS | Vitest：`faq-list` 内 14 个按钮，初始 `aria-expanded=false`；点击展开后 `true` 且答案可见（试看 90 秒说明），再次点击收起；14 问全部来自 `faq.json` | `reference/src/App.test.tsx`（FAQ 与咨询表单用例）、`docs/screenshots/overview-1440-full.png` |
| F7 价格与团购档位 | PASS | 浏览器 `/enterprise?step=1&people=10`：报价表 `rows=5`、`total=¥11,800`；Vitest：输入 7 显示「可选人数为 5、10、20、50」且无报价节点，输入 50 得 `¥49,000` 且 query `people=50`；`pricing.test.ts` 4 条覆盖早鸟截止前 1 秒、截止时刻、截止后 1 毫秒以及 5/10/20/50 档位总价与非法人数 | `docs/checks/browser-audit.log`（F7 行）、`docs/screenshots/enterprise-1440.png`、`reference/src/lib/pricing.test.ts`、`reference/src/routes/EnterprisePage.test.tsx` |
| F8 发票三字段校验与焦点 | PASS | 浏览器 `/enterprise?step=2&people=10` 直接点下一步：`activeId=invoice-title`、`errors=3`、`invalid=[invoice-title,invoice-taxId,invoice-email]`、`stillStep2=true`；Vitest 断言税号输入 `91330100ma2abcde12` 自动转为 `91330100MA2ABCDE12`，全部合法后进入第 3 步；`invoice.test.ts` 2 条覆盖 15/18/20 位税号、非法税号与邮箱、抬头长度 | `docs/checks/browser-audit.log`（F8 行）、`docs/screenshots/enterprise-invoice-errors-1440.png`、`reference/src/lib/invoice.test.ts`、`reference/src/routes/EnterprisePage.test.tsx` |
| F9 报名草稿与成功编号 | PASS | Vitest：选择 5 人档并填写三字段后 `localStorage[DRAFT_KEY]` 写入 `{people:5, invoice:{...}}`；卸载后重新渲染出现「已恢复上次报名草稿」，三字段回填；提交后出现成功面板，编号匹配 `^LF-\d{8}-[0-9A-Z]{4}$`，草稿键为 `null`；全流程仅本地静态资源（`smoke-preview.mjs` 只访问 preview 自身资源） | `reference/src/lib/draft.test.ts`（2 条）、`reference/src/routes/EnterprisePage.test.tsx`（草稿用例）、`docs/checks/verify.log` |
| F10 咨询表单校验与反馈 | PASS | Vitest：空表单提交 → 「称呼需为 2–20 个字符」且焦点在称呼；联系方式填 `not-valid` → 「请输入 11 位手机号或合法邮箱」且焦点在联系方式；填 `13800001234` 提交 → 成功面板，受理编号匹配 `^ZX-\d{8}-[0-9A-Z]{4}$` | `reference/src/App.test.tsx`（FAQ 与咨询表单用例）、`docs/checks/verify.log` |
| Q1 375px 四路由无横向滚动 | PASS | `/`、`/outline`、`/reviews`、`/enterprise` 四行均 `scrollWidth=375 bodyScrollWidth=375 innerWidth=375` | `docs/checks/browser-audit.log`（Q1 四行）、`docs/screenshots/*-375.png` |
| Q2 LCP ≤ 2.5s | PASS | 桌面 1440×900：`lcp=420.000ms`；移动 375×812：`lcp=1592.000ms` | `docs/checks/browser-audit.log`（Q2 desktop/mobile 两行） |
| Q3 CLS ≤ 0.1 | PASS | 桌面：`cls=0.000`；移动：`cls=0.000` | `docs/checks/browser-audit.log`（Q3 desktop/mobile 两行） |
| Q4 首屏 JS gzip ≤ 180KB | PASS | `js /assets/index-CMRmShTK.js raw=272.6KiB gzip=75.8KiB`；`first-screen JS chunks=1 gzip=75.8KiB`；`first-screen JS gzip: 75.8 KiB (budget 180 KiB)`、`budget OK`；`index.html` 不引用外部脚本 | `docs/checks/verify.log`（budget 段）、`reference/scripts/check-budget.mjs` |
| Q5 文本对比度 ≥ 4.5:1 | PASS | `min=5.02:1 fails=0`（遍历 `/` 全部可见文本节点，按 WCAG 相对亮度计算） | `docs/checks/browser-audit.log`（Q5 行） |
| Q6 试看视频规格 | PASS | ffprobe：`duration=180.000000`、`video:h264`、`audio:aac`、`size=1304074` 字节（1273.5 KiB ≤ 2048 KiB）；verify 输出 `media probe: duration=180.000s codecs=video:h264,audio:aac`、`media OK` | `docs/checks/media.log`、`docs/checks/verify.log`（media 段）、`reference/public/media/preview-meta.json` |

## 未自动化或需人工复核的说明

1. **F5 浏览器前进/后退**：浏览器自动化覆盖了带参 URL 直达恢复；「后退恢复」在实现上由 React Router 的 `useSearchParams` 驱动（筛选是 URL 的函数），并已由 Vitest 的 URL 往返与重挂载断言覆盖，未单独做浏览器历史栈自动化。
2. **F9 浏览器端 localStorage**：由 Vitest（jsdom localStorage）验证写入、恢复、提交清除与编号格式；未在真实浏览器里自动跑完三步，复核人可按 `docs/rubric-selfcheck.md` 的步骤手工走查。
3. **V5 的 loading/error 两态**：`loading` 在真实无头 Edge 播放时可能极短（readyState 很快到 4），`error` 由 `?preview=error` 与组件测试覆盖；真实播放行已验证 `playing` 与 `ended`。
4. **Q2/Q3**：为本地 preview 构建、无网络节流的无头 Edge 读数；结果远低于阈值（LCP 420ms / 1592ms，CLS 0），不同机器会有波动，复核时以复跑 `npm run audit` 为准。
5. **Node 版本**：提案与 `package.json` 声明 Node 20 及以上；本次实测环境只有 Node v22.22.2，未在 Node 20 实跑，已在 README 与交付正文如实注明。
