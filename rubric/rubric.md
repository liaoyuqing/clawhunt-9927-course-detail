# rubric · 22 条验收判据

本文件是这道「课程详情页 · Visual Coding · 专家」题的评分表，适用于任何按 `brief/` 与 `inputs/` 完成的网站实现；`reference/` 是其中一份参考成品，`docs/rubric-selfcheck.md` 记录参考成品逐条的实测结果。

- 共 **22 条**：视觉 6 条（V1–V6）、功能 10 条（F1–F10）、定量 6 条（Q1–Q6）。
- 每条都只允许判定「是」或「否」：全部达标条件都满足为「是」，任一项不满足为「否」。
- 每条给出：达标条件（是）、判定方法、证据要求、反例（否）。判定使用可复现的 DOM/样式/网络/文件读数，不采信主观描述。
- 运行参考自有检查：`node scripts/rubric-lint.mjs` 应输出 `22 criteria, 0 subjective, 0 missing-method`。
- 金额以 `inputs/plans.json` 为准（单位为分，页面展示为元）；计数以 `inputs/*.json` 为准；下拉/按钮文本允许同义表述，但数值、格式、行为必须一致。

## 视觉（Visual，6 条）

### V1 设计令牌与品牌色一致
- 达标条件（是）：在 1440×900 打开 `/`，主报名按钮的计算背景色为 rgb(11, 93, 75)，品牌标识（页头品牌图形或文字标记）主色同为 rgb(11, 93, 75)，模块编号或眉题的强调色为 rgb(180, 83, 9)，浅色标签背景为 rgb(228, 241, 236)；四项与 `inputs/design-tokens.json` 的 primary、accent、badgeSoft 一致，任一项不等为否。
- 判定方法：用浏览器 DevTools 或 Puppeteer/Playwright 读取 getComputedStyle 的 backgroundColor/color，对照 `inputs/design-tokens.json`。
- 证据要求：浏览器检查日志含 V1 的实测颜色值与 PASS/FAIL，以及 1440×900 的 `/` 截图。
- 反例（否）：主按钮使用未在 tokens 中出现的颜色，或 emphasis 色被替换为其他橙色。

### V2 1440×900 首屏关键信息齐全
- 达标条件（是）：1440×900 视口、页面滚动位置为顶部时，课程名 H1、讲师信息、开课时间、个人价金额、主报名按钮五者的边界框均可见，top ≥ 0 且 bottom ≤ 900；任一不可见或超出首屏为否。
- 判定方法：脚本读取五个元素的 getBoundingClientRect 与 visibility/display；元素用语义定位（h1、讲师区块、含开课日期的文本块、个人价格数字、主报名按钮），不要求特定类名。
- 证据要求：浏览器检查日志含五个元素的 bottom 数值与 PASS/FAIL，以及 `overview-1440.png`。
- 反例（否）：价格卡被挤到第二屏，或 1440 宽度下主按钮不可见。

### V3 375px 导航与单列布局
- 达标条件（是）：375×812 下四个路由导航入口（课程概览、课程大纲、学员评价、企业团购）均可见、可点击，热区高度 ≥ 44px 且右边界 ≤ 375.5px；主内容区块在 375px 下为单列堆叠，价格卡、播放器、报名表单的宽度均不超过视口（页面整体横向滚动另由 Q1 判定）。导航入口少于 4 个或任一越界为否。
- 判定方法：脚本读取 375 视口下四个导航链接的宽高与左右边界，并人工核对 375px 截图；导航可以是同排换行、横向滚动容器或折叠菜单，展开后四入口均可用即可。
- 证据要求：浏览器检查日志含 V3 的四个入口宽高与边界值，以及 `overview-375.png`、`outline-375.png`、`reviews-375.png`、`enterprise-375.png`。
- 反例（否）：导航入口在 375px 被裁切、需要横向拖动页面才能看到，或价格卡宽度大于视口。

### V4 键盘焦点可见
- 达标条件（是）：在 `/` 连续按 Tab，任一可交互元素获得键盘焦点时，计算样式 outline-style 为 solid、outline-width ≥ 3px、outline-color 为 rgb(29, 78, 216)、outline-offset 为 2px；页面首个 Tab 焦点与至少一个按钮/输入框均满足。任一不满足为否。
- 判定方法：Puppeteer 或手工按 Tab 后读取 document.activeElement 的 getComputedStyle，对照 focusRing 令牌。
- 证据要求：浏览器检查日志含 V4 的元素 tag 与四个样式值，以及 `focus-ring-1440.png`。
- 反例（否）：outline 为 none、宽度小于 3px、颜色不是 #1D4ED8，或焦点环只在鼠标点击时出现。

### V5 试看播放器五态可区分
- 达标条件（是）：播放器根节点在五种情形下分别带 data-state="idle" / "loading" / "playing" / "ended" / "error"，且状态区域文案不同：idle 含「未播放」，loading 含「正在准备试看片段」，playing 含「播放中」，ended 含「试看结束，购买后解锁全部 38 节」，error 含「试看片段加载失败，请重试」；直达 `/?preview=ended` 与 `/?preview=error` 可复现 ended 与 error；error 态有重试按钮。任一状态缺失或文案相同为否。
- 判定方法：分别通过点击播放、模拟 waiting/timeupdate/error 事件或直达带 query 的 URL，读取 data-state 与状态区文本；Vitest 与浏览器均可。
- 证据要求：浏览器检查日志的 ended URL restore 行与状态行，`player-idle-1440.png`、`player-ended-url-1440.png`；组件测试日志。
- 反例（否）：只有播放/暂停两态，ended 与 idle 文案相同，或没有 error 态与重试入口。

### V6 字号层级与 8px 间距
- 达标条件（是）：1440×900 下 H1 计算字号 ≥ 40px，body 字号 = 16px 且计算行高 ≥ 24px，任取一张卡片容器的上下左右 padding 均为 8 的倍数；任一不满足为否。
- 判定方法：Puppeteer 读取 H1、document.body 与首个卡片容器的 getComputedStyle（font-size、line-height、padding-*）。
- 证据要求：浏览器检查日志含 V6 的 h1/body/lineHeight/padding 实测值，以及 `overview-1440.png`。
- 反例（否）：H1 为默认 32px、body 行高 normal、卡片内边距出现 5px/10px 等非 8 倍数。

## 功能（Functional，10 条）

### F1 信息架构与数据一致性
- 达标条件（是）：四个路由 `/`、`/outline`、`/reviews`、`/enterprise` 均返回 200 并渲染对应页面；导航当前项带 aria-current="page"；大纲页列出 6 个模块、38 节（L01–L38）且顶部汇总含「38 节」「6 个模块」「9 小时 40 分」；试看播放器进度条上渲染 38 个章节标记。任一项缺失为否。
- 判定方法：本地 preview 启动后访问四个路由读状态码；浏览器读取大纲页的模块数、课时节点数、汇总文本与章节标记数量；Vitest 或脚本校验数据。
- 证据要求：preview 冒烟日志的四路由 200 行、浏览器检查日志的 F1 outline data 行、`outline-1440.png`。
- 反例（否）：只有 2 个路由可用、课时只有 30 节、章节标记数量不是 38。

### F2 试看 90 秒边界
- 达标条件（是）：播放试看视频到或拖动超过 01:30 时，currentTime 被钳制为 90 秒（误差 < 0.05 秒）且 paused=true，播放器进入 ended 并显示「试看结束，购买后解锁全部 38 节」；URL query 含 `preview=ended` 与 `t=90`；直达 `/?preview=ended` 以结束态显示并停在 01:30。仍可继续播放、或 currentTime > 90 为否。
- 判定方法：Puppeteer 真实播放并跳至 88.8 秒后等待结束；或 Vitest 模拟 timeupdate 到 95 秒；读取 video.currentTime、paused、data-state、location.search 与结束文案。
- 证据要求：浏览器检查日志的 F2 两行与 `player-ended-real-1440.png`、`player-ended-url-1440.png`；Vitest 结果。
- 反例（否）：视频播放到 120 秒、拖动超过 90 秒仍能继续播放、或结束后 t 不是 90。

### F3 键盘操作与减少动效
- 达标条件（是）：聚焦播放按钮按空格或回车可切换播放/暂停，按钮 aria-pressed 与 data-state="playing" 同步；Tab 可到达全部可交互控件且不出现焦点陷阱；在 prefers-reduced-motion: reduce 下按钮计算 transition-duration ≤ 0.00002 秒，且 documentElement 的 scroll-behavior 为 auto。任一不满足为否。
- 判定方法：Vitest 用 userEvent 操作播放按钮与播放器容器空格键；Puppeteer 用 emulateMediaFeatures 设置 reduce 后读取计算 transition-duration 与 scroll-behavior。
- 证据要求：组件测试结果；浏览器检查日志的 F3 行；`focus-ring-1440.png`。
- 反例（否）：空格键不触发播放、aria-pressed 不随播放变化、减少动效下仍有 200ms 过渡。

### F4 评价筛选组合正确
- 达标条件（是）：`/reviews` 初始显示「共 217 条」；只看 1 星为 4 条，只看 5 星为 132 条，只看含视频为 31 条，4 星 + 含视频为 9 条，5 星 + 含视频为 15 条；关键词「答疑」为 75 条，「海上」为 89 条，「修补」为 92 条，「答疑」+ 5 星为 56 条；无结果组合显示空状态与「清除筛选」按钮。任一条计数不符为否。
- 判定方法：以 URL 直达各筛选参数组合，逐条读取结果计数与卡片数量；可用脚本或手工逐条核对；关键词匹配标题、正文、作者、标签（忽略英文大小写）。
- 证据要求：Vitest 用例输出；浏览器检查日志的 F4 review URL restore 行；`reviews-1440.png`、`reviews-filtered-1440.png`。
- 反例（否）：关键词只匹配标题不匹配正文/标签、组合筛选未同时生效、空结果页面报错。

### F5 评价筛选 URL 同步与非法参数回退
- 达标条件（是）：在 `/reviews` 修改星级、关键词、含视频、排序后，地址栏 query 立即含对应 `stars`/`q`/`video`/`sort`；刷新、复制链接直达、浏览器前进后退后控件值与结果计数一致；非法参数 `stars=9`、`video=maybe`、`sort=hot` 不报错，按默认筛选显示「共 217 条」；清除筛选后 query 为空且计数 217。任一不满足为否。
- 判定方法：在页面操作并读取 location.search、控件值与结果计数；刷新与后退；直达非法 query 的 URL；Vitest 校验 query 解析与组件。
- 证据要求：浏览器检查日志的 F4 review URL restore 行；Vitest 结果；`docs/rubric-selfcheck.md` 记录的操作步骤与预期值。
- 反例（否）：筛选条件只存组件状态不写 URL、刷新后丢失、stars=9 返回 0 条或白屏。

### F6 FAQ 14 问可展开收起
- 达标条件（是）：课程概览页 FAQ 区块渲染 14 个问题按钮，初始全部 aria-expanded="false"；点击或用键盘回车/空格激活任一问题后 aria-expanded="true" 且对应答案区域可见，再次激活收起；任一问题不能展开或数量不等于 14 为否。
- 判定方法：Vitest 用 userEvent 遍历 14 问验证数量、初始状态、点击与键盘展开/收起；浏览器读取按钮数量与 aria-expanded 变化。
- 证据要求：Vitest 结果（FAQ 用例）；`overview-1440-full.png`。
- 反例（否）：14 问全部默认展开且无法收起、键盘无法触发、只渲染 10 问。

### F7 价格与团购档位
- 达标条件（是）：个人价在 2027-01-05T23:59:59+08:00 前（含该时刻）为 1480 元并显示早鸟价标签，截止后 1 毫秒起为 1680 元且价格卡与主报名按钮不再出现「早鸟」字样；`/enterprise` 展示 5 行报价（个人 1 人 + 5/10/20/50 人档）；报价器输入 10 得单价 ¥1,180/人、总价 ¥11,800，输入 5/20/50 分别得 ¥6,400 / ¥21,600 / ¥49,000；输入 7 或非数字时显示字段级错误「可选人数为 5、10、20、50」且不生成报价。任一金额或校验不符为否。
- 判定方法：Vitest 用固定时间戳测截止前 1 秒、截止时刻、截止后 1 毫秒三个点；浏览器读报价表行数与 10 人报价，再把人数输入改为 7 读错误与无报价节点。
- 证据要求：Vitest 结果；浏览器检查日志的 F7 pricing table five rows and 10-person quote 行；`enterprise-1440.png`。
- 反例（否）：截止后仍显示 1480、7 人按 5 人档计价、输入 7 仍出现报价。

### F8 发票三字段校验与焦点
- 达标条件（是）：第 2 步对发票抬头、税号、接收邮箱做字段级校验：抬头去空格后 <2 或 >60 字符报错；税号非 15/18/20 位大写字母数字报错；邮箱格式非法报错。点击下一步或提交时，错误字段带 aria-invalid="true" 且 aria-describedby 指向错误文本；焦点移到字段顺序中的首个错误字段（抬头、税号、邮箱顺序）并停留在第 2 步；税号输入自动去空格并转大写。任一失败为否。
- 判定方法：浏览器在 `/enterprise?step=2&people=10` 直接点击下一步，读 3 个错误文本、aria-invalid 列表与 document.activeElement.id；Vitest 测 validateInvoice 与表单。
- 证据要求：浏览器检查日志的 F8 invoice validation focuses first error 行；`enterprise-invoice-errors-1440.png`；Vitest 结果。
- 反例（否）：错误只弹提示不标字段、焦点留在按钮上、非法税号可进入第 3 步。

### F9 报名草稿与成功编号
- 达标条件（是）：第 1 步选择 5/10/20/50 档或第 2 步输入发票字段后，localStorage 键 `lingfeng.9927.enrollment-draft.v1` 含 `{people, invoice:{title,taxId,email}}`；刷新或重新打开 `/enterprise` 后输入恢复并出现「已恢复上次报名草稿」；完成 3 步提交后清除该草稿并出现成功面板，报名编号匹配 `^LF-\d{8}-[0-9A-Z]{4}$` 且日期为北京时间当日；全流程不发起外部网络请求。任一不符为否。
- 判定方法：Vitest 在测试环境 localStorage 填表、卸载重渲染验证恢复与提交；浏览器可重复手动流程并观察 Network 仅本地静态资源。
- 证据要求：Vitest 结果；`docs/rubric-selfcheck.md` 中的步骤与实测编号样例；如用浏览器实测，保存 localStorage 读数。
- 反例（否）：刷新后草稿为空、提交后编号格式错误、草稿未清除。

### F10 咨询表单校验与反馈
- 达标条件（是）：课程概览页底部咨询表单含咨询主题（4 个选项）、称呼（2–20 字符）、联系方式（11 位手机号或合法邮箱）；非法输入提交时显示字段级错误并将焦点移到首个错误字段；合法提交后显示受理编号（匹配 `^ZX-\d{8}-[0-9A-Z]{4}$`）与「1 个工作日内回复」，且不向外部地址发起请求。任一不符为否。
- 判定方法：Vitest 用 userEvent 提交空表单与合法表单，读错误文本、焦点与受理编号；浏览器可手工走查并观察 Network。
- 证据要求：Vitest 结果；`docs/checks/verify.log` 的 22 passed 行。
- 反例（否）：空表单可直接成功、联系方式无校验、提交时调用外部接口。

## 定量（Quantitative，6 条）

### Q1 375px 四路由无横向滚动
- 达标条件（是）：375×812 视口下依次访问 `/`、`/outline`、`/reviews`、`/enterprise`，每一路由 document.documentElement.scrollWidth 与 document.body.scrollWidth 均 ≤ 375；任一 >375 为否。
- 判定方法：Puppeteer 设置 375×812 视口，遍历四路由读取 scrollWidth 与 innerWidth。
- 证据要求：浏览器检查日志的 4 行 Q1；`overview-375.png`、`outline-375.png`、`reviews-375.png`、`enterprise-375.png`。
- 反例（否）：reviews 的长关键词或 enterprise 的 5 列报价表把页面撑到 420px。

### Q2 LCP ≤ 2.5s
- 达标条件（是）：1440×900 与 375×812 下打开 `/`，在本地 preview 构建、无网络节流条件下，PerformanceObserver 记录的 LCP 均 ≤ 2500ms。
- 判定方法：在 evaluateOnNewDocument 注入 largest-contentful-paint observer，等待网络空闲与 250ms 后滚动到底再回顶并读取最大值（也可用 Lighthouse 复核）。
- 证据要求：浏览器检查日志的 Q2 desktop/mobile 两行（实测毫秒值）。
- 反例（否）：LCP 3000ms，或首屏大图无尺寸导致延后绘制。

### Q3 CLS ≤ 0.1
- 达标条件（是）：同 Q2 的加载与滚动过程中，layout-shift 条目（hadRecentInput 为 false）累计值 ≤ 0.1。
- 判定方法：注入 layout-shift observer 读取累计值；可用 Lighthouse 复核。
- 证据要求：浏览器检查日志的 Q3 desktop/mobile 两行（实测值）。
- 反例（否）：字体、视频或价格卡加载后跳动，CLS 为 0.25。

### Q4 首屏 JS gzip ≤ 180KB
- 达标条件（是）：构建产物 dist/index.html 直接引用的 JS chunk（含 modulepreload）gzip 后合计 ≤ 180 KiB（184320 字节），且 index.html 不引用外部域名脚本。
- 判定方法：解析 dist/index.html 引用的 JS 文件，按 gzip 后的字节数求和（`npm run verify` 的 budget 段或等价脚本）。
- 证据要求：`docs/checks/verify.log` 的 budget 段（chunk 名、raw/gzip 数值与 budget OK）。
- 反例（否）：首屏 gzip 200 KiB，或把全部依赖打包进一个未拆分的入口 chunk。

### Q5 文本对比度 ≥ 4.5:1
- 达标条件（是）：1440×900 下 `/` 全部可见且未 aria-hidden 的文本节点，其前景色与最近非透明背景色的对比度均 ≥ 4.5:1；最小比值 < 4.5 或存在失败节点为否。
- 判定方法：遍历文本节点，按 WCAG 相对亮度公式计算比值，跳过 hidden 元素与跳转链接；失败项打印文本、比例与标签。
- 证据要求：浏览器检查日志的 Q5 行（min 比值与 fails 数量）。
- 反例（否）：用 #B45309 文字配浅橙底导致 3.2:1，或灰色辅助文字低于 4.5。

### Q6 试看视频规格
- 达标条件（是）：`reference/public/media/preview-3min.mp4` 经 ffprobe 读取：时长 179.8–180.2 秒、视频编码 h264、音频编码 aac、文件大小 ≤ 2 MiB（2097152 字节）；三项任一不符为否。
- 判定方法：ffprobe 读取 duration、codec_name 与 size；或运行 `npm run verify` 的 media 段。
- 证据要求：`docs/checks/media.log`（ffprobe 实测字段）与 `docs/checks/verify.log` 的 media 段。
- 反例（否）：只有 90 秒静帧、编码为 webm/vp8、文件 5MB。
