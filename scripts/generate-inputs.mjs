import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const INPUTS = join(ROOT, 'inputs');
const WORK = join(INPUTS, 'work');
const COPY = join(ROOT, 'reference', 'src', 'data');
const GENERATED_AT = '2026-12-28';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function writeJson(file, value) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(value, null, 2) + '\n', 'utf8');
}

// ---------------- course.json ----------------
const moduleDefs = [
  { id: 'M1', title: '叶片结构与损伤成因', outcomes: ['读懂复合材料铺层与主梁受力路径', '按成因链整理缺陷证据'], lessons: [
    ['L01', '风电叶片复合材料铺层与受力路径', 900, true],
    ['L02', '主梁、腹板与叶根连接结构识图', 840, false],
    ['L03', '陆地与海上机组的载荷差异', 720, false],
    ['L04', '运输、吊装与运行期损伤谱', 840, false],
    ['L05', '典型缺陷的成因链与取证思路', 960, false],
    ['L06', '模块一实操测验：从照片判断损伤类型', 1020, false],
  ] },
  { id: 'M2', title: '巡检与影像采集', outcomes: ['制定望远镜与无人机巡检站位', '按清晰度与重叠率验收影像'], lessons: [
    ['L07', '望远镜巡检的站位与光照选择', 900, false],
    ['L08', '无人机巡检航线与安全边界', 960, false],
    ['L09', '叶片表面影像的清晰度与重叠率', 840, false],
    ['L10', '无人机与望远镜影像对照', 900, true],
    ['L11', '雷击损伤的识别与记录', 840, false],
    ['L12', '前缘侵蚀与胶衣剥落的判读', 780, false],
    ['L13', '影像归档命名与元数据清单', 660, false],
  ] },
  { id: 'M3', title: '缺陷分级与判据', outcomes: ['按 Ⅰ–Ⅳ 级判据完成缺陷分级', '组织多视角证据链复核'], lessons: [
    ['L14', 'Ⅰ级缺陷：可继续运行的外观异常', 840, false],
    ['L15', 'Ⅱ级缺陷：限期复检的早期损伤', 900, false],
    ['L16', 'Ⅲ级缺陷：结构件的可见损伤', 960, false],
    ['L17', 'Ⅳ级缺陷：需要停机处置的情形', 1020, false],
    ['L18', '缺陷分级卡的使用与边界案例', 900, false],
    ['L19', '多视角证据链与复核记录', 840, false],
    ['L20', '分级案例：叶根裂纹与雷击复合损伤', 1080, true],
  ] },
  { id: 'M4', title: '修补工艺与材料', outcomes: ['按缺陷类型选择手糊、注胶或预浸料工艺', '控制固化窗口并完成外观验收'], lessons: [
    ['L21', '手糊修补：材料配比与固化窗口', 960, false],
    ['L22', '注胶修补：注入口选择与压力控制', 1020, false],
    ['L23', '预浸料修补：真空袋与温控流程', 1080, false],
    ['L24', '打磨坡口与层间打磨质量', 840, false],
    ['L25', '固化度检查与修补后外观验收', 780, false],
    ['L26', '工艺选择决策树：从缺陷到方案', 900, false],
  ] },
  { id: 'M5', title: '海上窗口期与作业许可', outcomes: ['核算气象与潮汐窗口', '完成作业许可与停工复评'], lessons: [
    ['L27', '海上气象窗口与潮汐窗口', 900, false],
    ['L28', '作业许可与工具箱会议', 720, false],
    ['L29', '高空与受限空间风险控制', 840, false],
    ['L30', '海上吊装与人员转运协同', 780, false],
    ['L31', '窗口期变更与停工复评', 900, false],
    ['L32', '海上修补案例复盘', 960, false],
  ] },
  { id: 'M6', title: '交付、验收与职业路径', outcomes: ['形成可审计的修补记录单', '准备质保期争议证据与结业方案'], lessons: [
    ['L33', '修补记录单与影像归档', 840, false],
    ['L34', '与业主、主机商的责任边界', 780, false],
    ['L35', '质保期常见争议与证据准备', 900, false],
    ['L36', '从技师到检测班组长', 720, false],
    ['L37', '结业项目说明：一份完整修补方案', 1020, false],
    ['L38', '结业答辩与后续学习路径', 960, false],
  ] },
];

// The first 20 lesson durations each gain 60 seconds so the 38 lessons sum to exactly 9 h 40 min (34800 s).
let lessonIndex = 0;
let cursor = 0;
const modules = moduleDefs.map((m) => {
  const moduleStart = cursor;
  const lessons = m.lessons.map(([id, title, baseDuration, preview]) => {
    lessonIndex += 1;
    const durationSeconds = baseDuration + (lessonIndex <= 20 ? 60 : 0);
    const chapterStartSeconds = cursor;
    cursor += durationSeconds;
    return { id, title, moduleId: m.id, durationSeconds, preview, chapterStartSeconds };
  });
  return {
    id: m.id, title: m.title, outcomes: m.outcomes,
    startSeconds: moduleStart, durationSeconds: cursor - moduleStart, lessonCount: lessons.length, lessons,
  };
});
const totalDurationSeconds = cursor;
const totalLessons = lessonIndex;
if (totalLessons !== 38) throw new Error('lesson count must be 38, got ' + totalLessons);
if (totalDurationSeconds !== 34800) throw new Error('total duration must be 34800, got ' + totalDurationSeconds);

const brand = {
  name: '岭风学堂',
  latinName: 'Lingfeng Academy',
  tagline: '把现场经验，练成可复用的手艺',
  positioning: '专注风电运维与复合材料修复的在线实操职业教育品牌（虚构）',
  foundedYear: 2021,
  serviceHours: '周一至周六 09:00–20:00（北京时间）',
};

const course = {
  meta: { schema: 'lingfeng.course.v1', generatedBy: 'scripts/generate-inputs.mjs', generatedAt: GENERATED_AT, license: 'CC-BY-4.0', fictional: true },
  brand,
  course: {
    id: 'LF-BLADE-ADV-2027',
    title: '风机叶片检测与修复·高级班',
    subtitle: '从影像判读到海上窗口期作业，38 节完成一次可验收的缺陷处置闭环',
    level: '高级',
    audience: ['风电运维技师', '叶片检修班组长', '新能源运维转岗工程师'],
    instructor: {
      name: '宋知远',
      title: '岭风学堂首席实操讲师（虚构）',
      experienceYears: 12,
      bio: '虚构讲师。设定为 12 年陆上与海上风机叶片检修经历，长期负责缺陷分级复核与修补方案评审；在本课程中讲授影像判读、缺陷分级、修补工艺与海上窗口期作业。',
      credentials: ['虚构：陆上及海上叶片检修 12 年', '虚构：主导 3 套缺陷分级卡的现场落地', '虚构：带教检修班组 40 余人'],
      fictional: true,
    },
    startDate: '2027-01-12',
    startTime: '09:00',
    timezone: 'Asia/Shanghai',
    format: '线上直播 + 永久回看 + 2 次线上实操评审',
    totalLessons: 38,
    moduleCount: 6,
    totalDurationSeconds,
    previewSeconds: 90,
    previewVideo: { src: '/media/preview-3min.mp4', poster: '/media/preview-poster.svg', durationSeconds: 180, title: '《风机叶片检测与修复·高级班》试看片段' },
    outcomes: [
      '独立完成叶片影像采集、筛选与归档',
      '按 Ⅰ–Ⅳ 级判据给出有证据链的缺陷分级',
      '在手糊、注胶与预浸料修补之间做出工艺选择',
      '核算海上气象与潮汐窗口并准备作业许可',
      '用修补记录单与影像证据完成交付验收',
      '完成一份可用于班组复盘的结业修补方案',
    ],
    certificate: '结业需完成 38 节学习并提交结业修补方案，评审通过后发放电子结业证明（虚构）。',
    prerequisites: '建议具备 1 年以上风电运维或复合材料相关现场经验；无经验者需先完成先修课《复合材料基础》。',
    seatsPerCohort: 120,
    nextCohort: { startDate: '2027-01-12', startTime: '09:00', timezone: 'Asia/Shanghai', seatNote: '线上直播席位 120 个，回看不限席位' },
  },
  modules,
};
writeJson(join(INPUTS, 'course.json'), course);

// ---------------- reviews.json ----------------
const rng = mulberry32(99272027);
const starPool = [
  ...Array(132).fill(5), ...Array(51).fill(4), ...Array(22).fill(3), ...Array(8).fill(2), ...Array(4).fill(1),
];
for (let i = starPool.length - 1; i > 0; i -= 1) {
  const j = Math.floor(rng() * (i + 1));
  [starPool[i], starPool[j]] = [starPool[j], starPool[i]];
}
const sources = ['官网学员', '企业内训', '公开课学员'];
const authors = ['海风检修员', '叶片班组老周', '云端巡检员', '复合材料小陈', '海上窗口期', '塔筒下的笔记', '叶根螺栓', '胶衣修补匠', '巡检航线的阿岚', '轮毂里的扳手', '班组学习委员', '高空作业票', '铺层判读员', '运维值班小谢', '叶片医生学徒', '潮汐表读者'];
const bodyByStar = {
  5: [
    '铺层判读那一节把受力路径讲透了，回到现场再拍叶片照片，判断比之前稳得多。',
    '海上窗口期和作业许可两节很实用，班组长听完直接改了班前会清单。',
    '修补工艺决策树帮我少走弯路，手糊和注胶的边界终于分清了。',
    '讲师把 Ⅰ 到 Ⅳ 级缺陷的灰色地带拆得很细，课上给的判读顺序能直接用。',
    '试看片段里就能看出拍摄规范讲得扎实，正式课里的影像归档模板更省事。',
    '案例来自陆上和海上两类机组，复盘的时候能对照自己的巡检记录看。',
    '答疑环节把我卡了很久的叶根裂纹分级讲明白了，助教还补了复核清单。',
  ],
  4: [
    '内容扎实，案例多；如果能多给几套海上修补的完整影像就更好了。',
    '判读部分讲得清楚，答疑稍微滞后，回看能补上。',
    '修补工艺章节节奏紧凑，建议先看完模块二再来。',
    '大纲清楚，38 节的安排对上班族友好，回看体验不错。',
    '作业许可那节很贴近现场，练习题再多一点会更好。',
  ],
  3: [
    '基础结构讲得细，后半段节奏偏快，需要自己反复回看。',
    '影像采集部分内容好，但案例视频偏少，靠讲义补。',
    '修补材料配比讲得可以，期待补充不同气温下的固化窗口。',
  ],
  2: [
    '修补工艺演示偏理论，希望增加现场打磨坡口的近景镜头。',
    '课程更新前的章节顺序有点乱，找讲义花了些时间。',
  ],
  1: [
    '开课前的页面信息不全，后来补上了大纲；先给低分，观望后续更新。',
  ],
};
const titleByStar = {
  5: ['铺层判读讲透了', '海上窗口期很实用', '工艺决策树值得反复看', '分级边界讲得细', '试看就能看出功底', '案例贴近现场', '答疑解决了老问题'],
  3: ['内容扎实但节奏偏快', '影像部分案例偏少', '期待更多固化窗口数据'],
  4: ['内容扎实，案例多', '判读清楚，回看能补', '节奏紧凑但值得', '大纲安排友好', '贴近现场', '整体不错'],
  2: ['演示偏理论', '章节顺序有点乱'],
  1: ['开课前的信息不全'],
};
const tagPool = ['实操', '海上', '修补', '答疑', '影像判读', '作业许可', '案例', '大纲'];
const startDay = Date.UTC(2026, 7, 1);
const reviews = [];
for (let i = 0; i < starPool.length; i += 1) {
  const stars = starPool[i];
  const bodies = bodyByStar[stars];
  const titles = titleByStar[stars];
  const dayOffset = Math.floor(rng() * 142);
  const date = new Date(startDay + dayOffset * 86400000).toISOString().slice(0, 10);
  const source = sources[Math.floor(rng() * sources.length)];
  const hasVideo = i % 7 === 3;
  const tagCount = 1 + Math.floor(rng() * 2);
  const tags = [];
  while (tags.length < tagCount) {
    const t = tagPool[Math.floor(rng() * tagPool.length)];
    if (!tags.includes(t)) tags.push(t);
  }
  reviews.push({
    id: '',
    stars,
    source,
    hasVideo,
    date,
    author: authors[Math.floor(rng() * authors.length)],
    title: titles[Math.floor(rng() * titles.length)],
    body: bodies[Math.floor(rng() * bodies.length)],
    tags,
    verified: stars >= 3 ? rng() > 0.15 : rng() > 0.5,
  });
}
reviews.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
reviews.forEach((r, idx) => { r.id = 'RV-' + String(idx + 1).padStart(4, '0'); });
const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
let starSum = 0; let withVideoCount = 0;
for (const r of reviews) { distribution[r.stars] += 1; starSum += r.stars; if (r.hasVideo) withVideoCount += 1; }
const reviewData = {
  meta: { schema: 'lingfeng.reviews.v1', generatedBy: 'scripts/generate-inputs.mjs', generatedAt: GENERATED_AT, license: 'CC-BY-4.0', fictional: true, note: '全部为自编虚构评价，作者为虚构昵称，不含任何真实学员信息。' },
  summary: { count: reviews.length, average: Number((starSum / reviews.length).toFixed(2)), distribution, withVideo: withVideoCount },
  reviews,
};
if (reviews.length !== 217) throw new Error('review count must be 217, got ' + reviews.length);
writeJson(join(INPUTS, 'reviews.json'), reviewData);

// ---------------- faq.json ----------------
const faqs = [
  ['F01', '试看', '试看片段能看多久？', '试看片段可观看 90 秒，播放到 01:30 会自动停止并提示“试看结束，购买后解锁全部 38 节”。试看内容取自第 1 节和第 10 节的关键片段。'],
  ['F02', '试看', '试看视频一共多长？', '页面内置的试看源视频长 3 分钟，但试看播放器只开放前 90 秒；到 01:30 后继续播放或拖到更后面的位置都会被阻止。'],
  ['F03', '价格', '个人报名多少钱？', '个人报名标准价 1680 元；在 2027-01-05 23:59:59（北京时间）前完成报名可享早鸟价 1480 元。截止后自动恢复 1680 元，不再显示早鸟标签。'],
  ['F04', '早鸟', '早鸟价什么时候截止？', '早鸟价截止时间为 2027-01-05 23:59:59（北京时间），以订单创建时间为准。页面会按当前时间自动判断是否仍属于早鸟期。'],
  ['F05', '团购', '企业团购有哪些人数档位？', '企业团购只接受 5 人、10 人、20 人、50 人四个整档：5 人档 1280 元/人，10 人档 1180 元/人，20 人档 1080 元/人，50 人档 980 元/人。其他人数不会生成报价。'],
  ['F06', '团购', '企业团购能叠加早鸟价吗？', '不能叠加。企业团购价已经是阶梯价，与个人早鸟价互斥；报价器按所选人数档位直接计算总价。'],
  ['F07', '发票', '报名后如何开票？', '报名时需要填写三个发票字段：发票抬头、税号、接收邮箱。税号须为 15、18 或 20 位大写字母与数字；发票为增值税电子普通发票（虚构场景）。'],
  ['F08', '退款', '退款冷静期怎么算？', '自支付成功之时起 7 个自然日内可无理由申请全额退款；超过 7 天后按服务协议处理。本页面为演示场景，不含真实支付。'],
  ['F09', '开课', '什么时候开课？错过直播怎么办？', '本期 2027-01-12 09:00（北京时间）开课，线上直播席位 120 个。直播后提供永久回看，回看不限席位。'],
  ['F10', '学习', '38 节课一共多长时间？', '共 6 个模块、38 节，合计 9 小时 40 分（34800 秒）。每节时长可在“课程大纲”页逐节查看。'],
  ['F11', '学习', '哪些章节可以试看？', '第 1 节《风电叶片复合材料铺层与受力路径》、第 10 节《无人机与望远镜影像对照》、第 20 节《分级案例：叶根裂纹与雷击复合损伤》带有试看标记，试看片段从中剪辑。'],
  ['F12', '证书', '学完有证书吗？', '完成 38 节学习并提交结业修补方案，通过线上评审后可获得电子结业证明。证书名称与编号规则均为虚构设定。'],
  ['F13', '先修', '需要什么基础？', '建议具备 1 年以上风电运维或复合材料现场经验。没有现场经验的学习者，建议先完成先修课《复合材料基础》。'],
  ['F14', '咨询', '报名前想确认企业内训或多人安排怎么办？', '可以在课程概览页底部填写咨询表单：选择咨询主题、填写称呼与联系方式后提交，页面会给出受理编号与回复时效说明；本页面不会向外部发送数据。'],
];
if (faqs.length !== 14) throw new Error('faq count must be 14');
const faqData = {
  meta: { schema: 'lingfeng.faq.v1', generatedBy: 'scripts/generate-inputs.mjs', generatedAt: GENERATED_AT, license: 'CC-BY-4.0', fictional: true },
  faqs: faqs.map(([id, topic, question, answer]) => ({ id, topic, question, answer })),
};
writeJson(join(INPUTS, 'faq.json'), faqData);

// ---------------- plans.json ----------------
const plans = {
  meta: { schema: 'lingfeng.plans.v1', generatedBy: 'scripts/generate-inputs.mjs', generatedAt: GENERATED_AT, license: 'CC-BY-4.0', fictional: true, currency: 'CNY', note: '金额单位为分；金额与日期均为虚构业务设定。' },
  currency: 'CNY',
  individual: {
    id: 'IND-1',
    label: '个人报名（1 人）',
    regularPriceCents: 168000,
    earlyBirdPriceCents: 148000,
    earlyBirdDeadline: '2027-01-05T23:59:59+08:00',
    earlyBirdNote: '早鸟价截至 2027-01-05 23:59:59（北京时间）；企业团购不叠加早鸟价。',
  },
  enterprise: {
    tiers: [
      { people: 5, pricePerPersonCents: 128000, label: '5 人档' },
      { people: 10, pricePerPersonCents: 118000, label: '10 人档' },
      { people: 20, pricePerPersonCents: 108000, label: '20 人档' },
      { people: 50, pricePerPersonCents: 98000, label: '50 人档' },
    ],
    allowedPeople: [5, 10, 20, 50],
    note: '企业团购按整档报名，可选人数只有 5、10、20、50；报价器不接受其他人数。阶梯价不与早鸟价叠加。',
  },
  refund: { coolingOffDays: 7, rule: '自支付成功之时起 7 个自然日内可无理由申请全额退款；超过 7 天按服务协议处理。' },
  invoice: {
    requiredFields: ['title', 'taxId', 'email'],
    labels: { title: '发票抬头', taxId: '税号', email: '接收邮箱' },
    taxIdRule: '15、18 或 20 位大写字母与数字',
    type: '增值税电子普通发票',
  },
  pricingTable: [
    { tierId: 'individual', label: '个人 1 人', people: 1, price: '早鸟 1480 元 / 标准 1680 元', note: '早鸟截至 2027-01-05 23:59:59' },
    { tierId: 'tier-5', label: '企业 5 人', people: 5, price: '1280 元/人', note: '总价 6400 元' },
    { tierId: 'tier-10', label: '企业 10 人', people: 10, price: '1180 元/人', note: '总价 11800 元' },
    { tierId: 'tier-20', label: '企业 20 人', people: 20, price: '1080 元/人', note: '总价 21600 元' },
    { tierId: 'tier-50', label: '企业 50 人', people: 50, price: '980 元/人', note: '总价 49000 元' },
  ],
};
writeJson(join(INPUTS, 'plans.json'), plans);

// ---------------- design-tokens.json ----------------
const tokens = {
  meta: { schema: 'lingfeng.design-tokens.v1', generatedBy: 'scripts/generate-inputs.mjs', generatedAt: GENERATED_AT, license: 'CC-BY-4.0', fictional: true },
  brand: '岭风学堂',
  colors: {
    primary: '#0B5D4B', primaryStrong: '#084438', accent: '#B45309', accentSoft: '#FFF3E0',
    ink: '#14201C', muted: '#4A5A54', canvas: '#F4F7F5', surface: '#FFFFFF', border: '#C9D6D1',
    danger: '#B3261E', dangerSoft: '#FDECEA', success: '#1B6B3A', successSoft: '#E7F4EC',
    focus: '#1D4ED8', onPrimary: '#FFFFFF', badge: '#0B5D4B', badgeSoft: '#E4F1EC',
  },
  typography: {
    fontFamily: '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", system-ui, sans-serif',
    sizes: { caption: '12px', small: '14px', body: '16px', lead: '18px', h3: '24px', h2: '32px', h1: '40px', display: '48px' },
    lineHeights: { tight: 1.2, normal: 1.5, relaxed: 1.6, display: 1.15 },
    weights: { regular: 400, medium: 500, semibold: 600, bold: 700 },
  },
  spacing: { base: 8, scale: [8, 16, 24, 32, 48, 64] },
  radius: { sm: '4px', md: '8px', lg: '16px', pill: '999px' },
  focusRing: { width: '3px', offset: '2px', color: '#1D4ED8', style: 'solid' },
  breakpoints: { mobile: 375, tablet: 768, desktop: 1440 },
  grid: {
    mobile: { columns: 4, margin: 16, gutter: 16 },
    desktop: { columns: 12, margin: 48, gutter: 24, maxWidth: 1200 },
  },
  motion: { durationFast: '120ms', durationBase: '200ms', easing: 'cubic-bezier(0.2, 0, 0, 1)', reducedMotion: '跟随系统 prefers-reduced-motion：动画与过渡降为接近 0，滚动不设平滑。' },
};
writeJson(join(INPUTS, 'design-tokens.json'), tokens);

// Copy the four app data files into the reference app.
for (const name of ['course.json', 'reviews.json', 'faq.json', 'plans.json', 'design-tokens.json']) {
  mkdirSync(COPY, { recursive: true });
  writeFileSync(join(COPY, name), JSON.stringify(JSON.parse((await import('node:fs')).readFileSync(join(INPUTS, name), 'utf8')), null, 2) + '\n', 'utf8');
}

console.log('inputs generated: ' + totalLessons + ' lessons, ' + modules.length + ' modules, ' + totalDurationSeconds + ' seconds');
console.log('reviews generated: ' + reviews.length + ' (average ' + reviewData.summary.average + ', withVideo ' + withVideoCount + ')');
console.log('faqs generated: ' + faqs.length);
console.log('tiers: ' + plans.enterprise.tiers.map((t) => t.people + '=' + t.pricePerPersonCents).join(', '));
console.log('data copies synced to reference/src/data');
