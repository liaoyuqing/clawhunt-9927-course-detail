# 需求 → 参考成品 → 用例 → rubric 对照表

本表把 `brief/R1.md`–`R3.md` 的每条编号需求映射到 `reference/` 的实际落点、验证用例与 `rubric/rubric.md` 条目。参考成品只是满足需求的一种实现；判分以需求与 rubric 为准。

| 需求编号 | 需求要点 | 参考成品落点（文件/路由/组件） | 验证用例与证据 | rubric 条目 |
| --- | --- | --- | --- | --- |
| R1-1 | 品牌令牌、字号、8px 间距、焦点环、导航四入口与 aria-current、键盘可达 | `reference/src/theme.ts`、`reference/src/styles/app.css`、`reference/src/components/SiteHeader.tsx` | `docs/checks/browser-audit.log` 的 V1/V4/V6 行；`docs/screenshots/focus-ring-1440.png`、`overview-1440.png`；`reference/src/App.test.tsx` 路由用例 | V1、V4、V6 |
| R1-2 | 课程概览页：首屏、价格卡与早鸟判断、学习收获、讲师、模块卡片、结语与声明 | `reference/src/routes/OverviewPage.tsx`、`reference/src/components/PriceCard.tsx`、`reference/src/components/SiteFooter.tsx` | `docs/checks/browser-audit.log` 的 V2/V6 行；`reference/src/lib/pricing.test.ts` 早鸟用例；`reference/src/App.test.tsx` | V2、V6、F7 |
| R1-3 | 大纲页：6 模块 38 节、时长、可试看标记、折叠与汇总 | `reference/src/routes/OutlinePage.tsx`、`reference/src/lib/course.ts` | `reference/src/App.test.tsx` 大纲用例；`docs/checks/browser-audit.log` 的 F1 outline data 行；`docs/screenshots/outline-1440.png` | F1 |
| R1-4 | 375px 与 1440px 双端可用、无横滚、首屏关键信息、无外网请求 | `reference/src/styles/app.css`、`inputs/svg/responsive-grid.svg` | `docs/checks/browser-audit.log` 的 V2/V3 与 Q1 四路由行；`reference/scripts/smoke-preview.mjs`（仅本地静态资源） | V2、V3、Q1 |
| R2-1 | 自研播放器：90 秒边界、五态、38 章节标记、空格/aria-pressed、错误重试 | `reference/src/components/PreviewPlayer.tsx`、`reference/src/lib/player.ts`、`reference/src/lib/course.ts` | `reference/src/lib/player.test.ts`、`reference/src/components/PreviewPlayer.test.tsx`；`docs/checks/browser-audit.log` 的 F2 两行与真实播放行；`docs/screenshots/player-ended-real-1440.png` | V5、F1、F2、F3 |
| R2-2 | 试看状态写入 URL query，ended/error 直达可恢复，非法值回退 | `reference/src/lib/player.ts` 的 `parsePreviewQuery`/`writePreviewQuery`、`PreviewPlayer.tsx` | `reference/src/lib/player.test.ts`、`PreviewPlayer.test.tsx`；`docs/checks/browser-audit.log` 的 F2 ended URL restore 行；`docs/screenshots/player-ended-url-1440.png` | V5、F2 |
| R2-3 | 评价区：星级/关键词/含视频/排序筛选、结果计数、URL 同步、非法参数回退、空状态 | `reference/src/routes/ReviewsPage.tsx`、`reference/src/lib/reviews.ts` | `reference/src/lib/reviews.test.ts`、`reference/src/App.test.tsx` 评价用例；`docs/checks/browser-audit.log` 的 F4 review URL restore 行；`docs/screenshots/reviews-1440.png`、`reviews-filtered-1440.png` | F4、F5 |
| R2-4 | FAQ 14 问默认收起、可展开/收起、键盘可操作 | `reference/src/components/Faq.tsx`、`reference/src/routes/OverviewPage.tsx` | `reference/src/App.test.tsx` FAQ 用例；`docs/screenshots/overview-1440-full.png` | F6 |
| R2-5 | 咨询表单：主题/称呼/联系方式校验、首个错误焦点、受理编号、不联网 | `reference/src/components/ConsultForm.tsx`、`reference/src/lib/enrollment.ts` | `reference/src/App.test.tsx` 咨询用例；`reference/src/lib/enrollment.ts` 编号格式 | F10 |
| R2-6 | 第二轮验收：双端可完成、播放器/筛选/FAQ 可键盘操作、可复现检查 | `reference/src/components/PreviewPlayer.tsx`、`reference/src/routes/ReviewsPage.tsx`、`reference/src/components/Faq.tsx` | `docs/checks/verify.log`（22 passed）、`docs/checks/browser-audit.log`（V3/F2/F3/F4 行） | V3、F2、F3、F4、F5、F6 |
| R3-1 | 企业团购页：五档报价、报价器人数校验、3 步报名、发票三字段校验与焦点、localStorage 草稿、报名编号、合规文案 | `reference/src/routes/EnterprisePage.tsx`、`reference/src/components/PricingTable.tsx`、`reference/src/lib/pricing.ts`、`reference/src/lib/invoice.ts`、`reference/src/lib/draft.ts` | `reference/src/lib/pricing.test.ts`、`invoice.test.ts`、`draft.test.ts`、`reference/src/routes/EnterprisePage.test.tsx`；`docs/checks/browser-audit.log` 的 F7/F8 行；`docs/screenshots/enterprise-1440.png`、`enterprise-invoice-errors-1440.png` | F7、F8、F9 |
| R3-2 | 时间规则：早鸟截止前 1480、截止后 1680 且价格卡与主按钮无早鸟文案；时区安全 | `reference/src/lib/pricing.ts`、`reference/src/routes/OverviewPage.tsx`、`reference/src/components/PriceCard.tsx` | `reference/src/lib/pricing.test.ts`（截止前 1 秒、截止时刻、截止后 1 毫秒三点） | F7 |
| R3-3 | 全站 Tab 可达、焦点环、空格播放、表单回车、减少动效 ≤0.01ms、无平滑滚动 | `reference/src/styles/app.css` 的 `prefers-reduced-motion` 规则、`reference/src/components/PreviewPlayer.tsx`、`reference/src/routes/EnterprisePage.tsx` | `docs/checks/browser-audit.log` 的 V4 行与 F3 prefers-reduced-motion 行；`reference/src/components/PreviewPlayer.test.tsx` | V4、F3 |
| R3-4 | 性能预算：首屏 JS gzip ≤180KB、LCP ≤2.5s、CLS ≤0.1、375px 无横滚、对比度 ≥4.5:1、视频规格 | `reference/scripts/check-budget.mjs`、`reference/scripts/check-media.mjs`、`reference/scripts/check-browser-audit.mjs`、`reference/public/media/preview-3min.mp4` | `docs/checks/verify.log`（budget/media 段）、`docs/checks/media.log`、`docs/checks/browser-audit.log`（Q1、Q2、Q3、Q4、Q5 各自一行）与 `docs/checks/media.log` | Q1、Q2、Q3、Q4、Q5、Q6 |
| R3-5 | 最终验收：R1/R2 不回退、四路由、可重复校验命令与日志 | `reference/package.json` 的 `verify` 脚本、`reference/scripts/verify.mjs`、`docs/checks/verify.log` | `npm ci && npm run verify` 输出 `22 passed`、`preview 200`、`verify OK`；四路由 200 | 全部 22 条 |

## 未在需求中出现的实现选择（可替换，不影响判分）

- 数据文件复制到 `reference/src/data/` 供构建使用，`scripts/check-data.mjs` 逐字节校验与 `inputs/` 一致。
- 组件库、状态管理、样式方案不限定；参考成品只用 React 18、React Router v6 与手写 CSS。
- 试看源视频 180 秒、试看上限 90 秒来自 `inputs/course.json`；章节标记按各节起始秒数等比映射到 180 秒时间轴。
- `value`/`label` 的具体中文措辞允许等价替换，但数值、格式（编号正则、税号规则、日期）必须一致。
- 参考成品的本地脚本（`verify.mjs`、`check-browser-audit.mjs` 等）只为可复现证据，选手可以用其他工具产生同类读数。
