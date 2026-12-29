import reviewsJson from "../data/reviews.json";

export interface Review {
  id: string;
  stars: number;
  source: string;
  hasVideo: boolean;
  date: string;
  author: string;
  title: string;
  body: string;
  tags: string[];
  verified: boolean;
}

export const allReviews: Review[] = reviewsJson.reviews as Review[];

export interface ReviewFilters {
  stars: number | null;
  q: string;
  videoOnly: boolean;
  sort: "newest" | "highest";
}

export const DEFAULT_REVIEW_FILTERS: ReviewFilters = { stars: null, q: "", videoOnly: false, sort: "newest" };

/** 非法 query 参数不抛错：stars 只接受 1–5，video 只接受 1/true，sort 只接受 highest，其余回退默认。 */
export function parseReviewParams(params: URLSearchParams): ReviewFilters {
  const rawStars = params.get("stars");
  const stars = rawStars && /^[1-5]$/.test(rawStars) ? Number(rawStars) : null;
  const q = (params.get("q") ?? "").trim().slice(0, 60);
  const rawVideo = (params.get("video") ?? "").toLowerCase();
  const videoOnly = rawVideo === "1" || rawVideo === "true";
  const sort = params.get("sort") === "highest" ? "highest" : "newest";
  return { stars, q, videoOnly, sort };
}

export function toReviewParams(filters: ReviewFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.stars) params.set("stars", String(filters.stars));
  if (filters.q.trim()) params.set("q", filters.q.trim());
  if (filters.videoOnly) params.set("video", "1");
  if (filters.sort === "highest") params.set("sort", "highest");
  return params;
}

export function matchesKeyword(review: Review, keyword: string): boolean {
  if (!keyword) return true;
  const haystack = [review.title, review.body, review.author, review.tags.join(" ")].join(" ").toLowerCase();
  return haystack.includes(keyword.toLowerCase());
}

export function filterReviews(reviews: Review[], filters: ReviewFilters): Review[] {
  const filtered = reviews.filter((review) => {
    if (filters.stars !== null && review.stars !== filters.stars) return false;
    if (filters.videoOnly && !review.hasVideo) return false;
    return matchesKeyword(review, filters.q);
  });
  filtered.sort((a, b) => {
    if (filters.sort === "highest" && b.stars !== a.stars) return b.stars - a.stars;
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    if (b.stars !== a.stars) return b.stars - a.stars;
    return a.id < b.id ? -1 : 1;
  });
  return filtered;
}

export interface ReviewSummary {
  count: number;
  average: number;
  distribution: Record<number, number>;
  withVideo: number;
}

/** 由数据现算综合评分与星级分布，不写死任何数字。 */
export function computeReviewSummary(reviews: Review[]): ReviewSummary {
  const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let starSum = 0;
  let withVideo = 0;
  for (const review of reviews) {
    distribution[review.stars] += 1;
    starSum += review.stars;
    if (review.hasVideo) withVideo += 1;
  }
  return {
    count: reviews.length,
    average: reviews.length === 0 ? 0 : Number((starSum / reviews.length).toFixed(2)),
    distribution,
    withVideo,
  };
}

export const REVIEW_SUMMARY = computeReviewSummary(allReviews);
