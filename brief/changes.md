# 变更对照表（R1 → R2 → R3）

> 说明：三轮委托是增量演进，不是三套独立页面。最终验收范围 = R1 + R2 + R3 的全部要求。

| 编号 | 能力 | R1 | R2 | R3 | 最终落点 |
| --- | --- | --- | --- | --- | --- |
| C1 | 路由 `/`、`/outline` | 新增 | 保持 | 保持 | `src/App.tsx`、`src/routes/OverviewPage.tsx`、`OutlinePage.tsx` |
| C2 | 路由 `/reviews` | 导航预留 | 新增 | 保持 | `src/routes/ReviewsPage.tsx` |
| C3 | 路由 `/enterprise` | 导航预留 | 导航指向 `#signup` 区块 | 新增完整页 | `src/routes/EnterprisePage.tsx` |
| C4 | 品牌令牌（色板、字号、8px 间距、焦点环） | 新增 | 保持 | 强化焦点可见与减少动效 | `src/theme.ts`、`src/styles/app.css` |
| C5 | 首屏（标题、讲师、开课、价格卡、CTA） | 新增 | CTA「观看 90 秒试看」改为定位到真实播放器 | 价格卡接入早鸟截止切换 | `OverviewPage.tsx`、`PriceCard.tsx` |
| C6 | 大纲 38 节 / 6 模块 / 9h40m | 新增 | 保持 | 保持 | `OutlinePage.tsx`、`src/lib/course.ts` |
| C7 | 试看播放器（90 秒边界、五态、38 章节标记） | 无（按钮暂锚点） | 新增 | 补全键盘与 URL 恢复 | `PreviewPlayer.tsx`、`src/lib/player.ts` |
| C8 | 评价筛选（星级 / 关键词 / 含视频 / 排序） | 无 | 新增并同步 URL query | 保持 | `ReviewsPage.tsx`、`src/lib/reviews.ts` |
| C9 | FAQ 14 问 | 仅锚点 | 新增可展开/收起 | 保持 | `Faq.tsx`、`OverviewPage.tsx` |
| C10 | 咨询表单 | 无 | 新增（主题 / 称呼 / 联系方式） | 保持 | `ConsultForm.tsx` |
| C11 | 企业团购五档报价与报价器 | 无 | 无（入口） | 新增 | `EnterprisePage.tsx`、`src/lib/pricing.ts` |
| C12 | 多步骤报名 + localStorage 草稿 + 报名编号 | 无 | 无 | 新增 | `EnterprisePage.tsx`、`src/lib/draft.ts`、`src/lib/invoice.ts` |
| C13 | 全站键盘可操作与 `prefers-reduced-motion` | 基础可达 | 播放器空格、FAQ 键盘 | 全站焦点环、减少动效收敛 | `app.css`、组件 |
| C14 | 性能预算（JS ≤180KB、LCP ≤2.5s、CLS ≤0.1、无横滚、对比度 ≥4.5:1、视频规格） | 未量化 | 未量化 | 新增验收门槛与脚本 | `reference/scripts/check-budget.mjs`、`check-media.mjs`、`check-browser-audit.mjs` |

## 每轮新增 / 变更一句话

- **R1**：立住课程概览与大纲两页，建立品牌令牌与双端布局，价格卡按当前时间显示早鸟价；导航为后两轮预留入口。
- **R2**：把「先体验」做实——自研播放器守住 90 秒试看边界并写 URL；评价区用星级 + 关键词 + 含视频 + 排序筛选并同步 URL；补全 FAQ 与咨询表单。
- **R3**：把「企业转化」与上线门槛做实——五档报价（个人 1 档 + 企业 4 档）与报价器、3 步报名、发票三字段校验与焦点定位、localStorage 草稿、报名编号；全站键盘、减少动效、性能预算。

## 明确不做（三轮均未要求）

- 在线支付、真实订单、真实开票、后端接口、登录与账号体系；
- 真实视频课程录像、真实讲师或学员数据；
- 多语言、暗色主题、课程列表页、搜索推荐等未在 R1–R3 出现的功能。
