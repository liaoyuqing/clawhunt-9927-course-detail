import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import StarRating from "../components/StarRating";
import {
  REVIEW_SUMMARY,
  allReviews,
  filterReviews,
  parseReviewParams,
  toReviewParams,
  type ReviewFilters,
} from "../lib/reviews";

const STAR_OPTIONS = [5, 4, 3, 2, 1];

export default function ReviewsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => parseReviewParams(searchParams), [searchParams]);
  const filtered = useMemo(() => filterReviews(allReviews, filters), [filters]);

  const updateFilters = (patch: Partial<ReviewFilters>) => {
    setSearchParams(toReviewParams({ ...filters, ...patch }), { replace: true });
  };
  const clearFilters = () => setSearchParams(new URLSearchParams(), { replace: true });

  return (
    <div className="page" data-testid="page-reviews">
      <header className="page-head">
        <p className="eyebrow">学员评价</p>
        <h1>{REVIEW_SUMMARY.count} 条虚构评价里的真实问题</h1>
        <p className="rating-summary" data-testid="reviews-summary">
          综合评分 <strong>{REVIEW_SUMMARY.average.toFixed(2)}</strong> / 5 · 共 {REVIEW_SUMMARY.count} 条评价 · {REVIEW_SUMMARY.withVideo} 条含视频
        </p>
        <p className="section__lead">全部为自编虚构评价，作者为虚构昵称；筛选条件会同步到地址栏，可直接分享或刷新恢复。</p>
      </header>

      <form className="filters card" role="search" aria-label="评价筛选" onSubmit={(event) => event.preventDefault()}>
        <div className="field">
          <label htmlFor="review-stars">星级</label>
          <select
            id="review-stars"
            value={filters.stars === null ? "all" : String(filters.stars)}
            onChange={(event) => updateFilters({ stars: event.target.value === "all" ? null : Number(event.target.value) })}
          >
            <option value="all">全部星级</option>
            {STAR_OPTIONS.map((star) => <option key={star} value={star}>{star} 星</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="review-keyword">关键词</label>
          <input
            id="review-keyword"
            type="search"
            value={filters.q}
            maxLength={60}
            aria-describedby="review-keyword-hint"
            onChange={(event) => updateFilters({ q: event.target.value })}
          />
          <p id="review-keyword-hint" className="hint">匹配标题、正文、作者与标签</p>
        </div>
        <div className="field field--check">
          <label htmlFor="review-video">
            <input
              id="review-video"
              type="checkbox"
              checked={filters.videoOnly}
              onChange={(event) => updateFilters({ videoOnly: event.target.checked })}
            />
            只看含视频
          </label>
        </div>
        <div className="field">
          <label htmlFor="review-sort">排序</label>
          <select
            id="review-sort"
            value={filters.sort}
            onChange={(event) => updateFilters({ sort: event.target.value as "newest" | "highest" })}
          >
            <option value="newest">最新</option>
            <option value="highest">最高星</option>
          </select>
        </div>
        <div className="filters__action">
          <button type="button" className="btn btn--ghost" onClick={clearFilters}>清除筛选</button>
        </div>
      </form>

      <p className="results-count" data-testid="review-count" aria-live="polite">共 {filtered.length} 条</p>

      {filtered.length === 0 ? (
        <div className="card empty-state" data-testid="review-empty">
          <p>没有符合条件的评价，换一个关键词或清除筛选试试。</p>
          <button type="button" className="btn btn--primary" onClick={clearFilters}>清除筛选</button>
        </div>
      ) : (
        <ul className="review-list">
          {filtered.map((review) => (
            <li key={review.id} className="card review-card" data-testid="review-card">
              <div className="review-card__meta">
                <StarRating stars={review.stars} />
                <span>{review.stars} 星</span>
                <span>{review.source}</span>
                <span>{review.date}</span>
                <span>{review.author}</span>
                {review.hasVideo ? <span className="tag tag--video">含视频</span> : null}
                {review.verified ? <span className="tag">已购课</span> : null}
              </div>
              <h2 className="review-card__title">{review.title}</h2>
              <p className="review-card__body">{review.body}</p>
              <ul className="tag-list" aria-label="评价标签">
                {review.tags.map((tag) => <li key={tag} className="tag tag--plain">#{tag}</li>)}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
