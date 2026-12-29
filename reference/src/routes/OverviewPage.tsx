import { Link } from "react-router-dom";
import ConsultForm from "../components/ConsultForm";
import Faq from "../components/Faq";
import PreviewPlayer from "../components/PreviewPlayer";
import PriceCard from "../components/PriceCard";
import StarRating from "../components/StarRating";
import {
  courseInfo,
  modules,
  previewLessonIds,
  totalDurationSeconds,
  totalLessons,
  totalModuleCount,
} from "../lib/course";
import { formatDateCn, formatDeadline, formatHoursMinutes, formatYuan } from "../lib/format";
import { individualPricing } from "../lib/pricing";
import { REVIEW_SUMMARY } from "../lib/reviews";

export default function OverviewPage() {
  const pricing = individualPricing();
  const ctaLabel = pricing.isEarlyBird
    ? `早鸟价 ${formatYuan(pricing.priceCents)} · 立即报名`
    : `标准价 ${formatYuan(pricing.priceCents)} · 立即报名`;

  return (
    <div className="page" data-testid="page-overview">
      <section className="hero" aria-labelledby="course-title">
        <div className="hero__main">
          <p className="eyebrow">高级实操课 · {formatDateCn(courseInfo.startDate)} 开课 · 线上直播</p>
          <h1 id="course-title" className="hero__title" data-testid="hero-title">{courseInfo.title}</h1>
          <p className="hero__subtitle">{courseInfo.subtitle}</p>
          <ul className="hero__meta" aria-label="课程关键信息">
            <li>{totalLessons} 节</li>
            <li>{totalModuleCount} 个模块</li>
            <li>{formatHoursMinutes(totalDurationSeconds)}</li>
            <li>线上直播 + 永久回看</li>
          </ul>
          <div className="instructor-line" data-testid="hero-instructor">
            <span className="avatar" aria-hidden="true">宋</span>
            <div>
              <p className="instructor-line__name">
                讲师 {courseInfo.instructor.name} <span className="tag">虚构人物</span>
              </p>
              <p className="instructor-line__meta">{courseInfo.instructor.experienceYears} 年陆上与海上叶片检修经历</p>
            </div>
          </div>
          <p className="hero__start" data-testid="hero-start">
            开课时间：{formatDateCn(courseInfo.startDate)} {courseInfo.startTime}（北京时间）
          </p>
          <div className="hero__actions">
            <Link to="/enterprise?step=1" className="btn btn--primary btn--large" data-testid="hero-cta">{ctaLabel}</Link>
            <a href="#preview" className="btn btn--outline btn--large">观看 90 秒试看</a>
          </div>
          <p className="hero__note">
            {pricing.isEarlyBird ? `早鸟截至 ${formatDeadline(pricing.deadlineIso)} · ` : ""}
            7 天冷静期 · 发票三字段：抬头 / 税号 / 邮箱
          </p>
        </div>
        <div className="hero__aside">
          <PriceCard pricing={pricing} />
        </div>
      </section>

      <section className="section" aria-labelledby="outcomes-title">
        <h2 id="outcomes-title">学完这门课，你能做什么</h2>
        <ul className="outcome-list">
          {courseInfo.outcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}
        </ul>
      </section>

      <section className="section" id="preview" aria-labelledby="preview-title">
        <h2 id="preview-title">先看 90 秒，再决定</h2>
        <p className="section__lead">
          试看内容取自第 {previewLessonIds.join("、")} 节的关键片段；源视频 3 分钟，试看只开放前 90 秒，播放到 01:30 自动停止。
        </p>
        <PreviewPlayer />
      </section>

      <section className="section" aria-labelledby="modules-title">
        <div className="section__head">
          <div>
            <h2 id="modules-title">6 个模块，一条完整的缺陷处置链</h2>
            <p className="section__lead">从铺层结构到海上窗口期，38 节按现场工作顺序组织。</p>
          </div>
          <Link to="/outline" className="btn btn--outline">查看完整大纲</Link>
        </div>
        <ol className="module-grid">
          {modules.map((module) => (
            <li key={module.id} className="card module-card">
              <p className="module-card__id">{module.id} · {module.lessonCount} 节</p>
              <h3><Link to={`/outline#${module.id}`}>{module.title}</Link></h3>
              <p className="module-card__meta">{formatHoursMinutes(module.durationSeconds)}</p>
              <p className="module-card__outcome">{module.outcomes[0]}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section" aria-labelledby="instructor-title">
        <h2 id="instructor-title">讲师</h2>
        <div className="card instructor-card">
          <div className="instructor-card__avatar" aria-hidden="true">宋</div>
          <div>
            <h3>{courseInfo.instructor.name} <span className="tag">虚构人物</span></h3>
            <p className="instructor-card__title">{courseInfo.instructor.title}</p>
            <p>{courseInfo.instructor.bio}</p>
            <ul className="instructor-card__credentials">
              {courseInfo.instructor.credentials.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <section className="section" aria-label="适合人群、结业与先修要求">
        <div className="info-grid">
          <div className="card info-card">
            <h3>适合人群</h3>
            <ul>
              {courseInfo.audience.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
          <div className="card info-card">
            <h3>结业与证书</h3>
            <p>{courseInfo.certificate}</p>
            <p>{courseInfo.format}</p>
          </div>
          <div className="card info-card">
            <h3>先修要求</h3>
            <p>{courseInfo.prerequisites}</p>
            <p>{courseInfo.nextCohort.seatNote}</p>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="rating-title">
        <h2 id="rating-title">学员评价</h2>
        <div className="card rating-card">
          <div>
            <p className="rating-card__score" data-testid="rating-score">{REVIEW_SUMMARY.average.toFixed(2)}</p>
            <StarRating stars={Math.round(REVIEW_SUMMARY.average)} />
            <p className="rating-card__meta">共 {REVIEW_SUMMARY.count} 条评价 · {REVIEW_SUMMARY.withVideo} 条含视频 · 数据来自 reviews.json</p>
          </div>
          <Link to="/reviews" className="btn btn--outline">查看全部评价</Link>
        </div>
      </section>

      <section className="section" id="faq" aria-labelledby="faq-title">
        <h2 id="faq-title">常见问题（14 问）</h2>
        <Faq />
      </section>

      <section className="section" id="consult" aria-labelledby="consult-title">
        <h2 id="consult-title">报名前还有问题？</h2>
        <p className="section__lead">留下咨询主题与联系方式，课程顾问会在 1 个工作日内回复（演示场景，不会向外部发送数据）。</p>
        <ConsultForm />
      </section>
    </div>
  );
}
