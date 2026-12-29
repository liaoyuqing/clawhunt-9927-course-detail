import { describe, expect, it } from "vitest";
import {
  DEFAULT_REVIEW_FILTERS,
  REVIEW_SUMMARY,
  allReviews,
  computeReviewSummary,
  filterReviews,
  matchesKeyword,
  parseReviewParams,
  toReviewParams,
} from "./reviews";

describe("评价筛选与 URL 参数", () => {
  it("合法参数取用，非法值回退默认，序列化可往返", () => {
    expect(parseReviewParams(new URLSearchParams("stars=4&q=+%E6%B5%B7%E4%B8%8A+&video=1&sort=highest"))).toEqual({
      stars: 4,
      q: "海上",
      videoOnly: true,
      sort: "highest",
    });
    expect(parseReviewParams(new URLSearchParams("stars=9&q=&video=maybe&sort=hot"))).toEqual(DEFAULT_REVIEW_FILTERS);
    const roundTrip = toReviewParams({ stars: 5, q: "答疑", videoOnly: true, sort: "highest" });
    expect(parseReviewParams(roundTrip)).toEqual({ stars: 5, q: "答疑", videoOnly: true, sort: "highest" });
  });

  it("星级、关键词、含视频组合筛选与排序结果和 217 条数据一致", () => {
    expect(filterReviews(allReviews, { ...DEFAULT_REVIEW_FILTERS, stars: 1 })).toHaveLength(4);
    expect(filterReviews(allReviews, { ...DEFAULT_REVIEW_FILTERS, videoOnly: true })).toHaveLength(31);
    expect(filterReviews(allReviews, { ...DEFAULT_REVIEW_FILTERS, q: "答疑" })).toHaveLength(75);
    expect(filterReviews(allReviews, { ...DEFAULT_REVIEW_FILTERS, stars: 5, q: "答疑" })).toHaveLength(56);
    expect(filterReviews(allReviews, { ...DEFAULT_REVIEW_FILTERS, stars: 4, videoOnly: true })).toHaveLength(9);
    expect(filterReviews(allReviews, { ...DEFAULT_REVIEW_FILTERS, q: "不存在关键词xyz" })).toHaveLength(0);
    const sample = allReviews[0];
    expect(matchesKeyword({ ...sample, title: "Advanced Blade Repair" }, "advanced")).toBe(true);
    const highest = filterReviews(allReviews, { ...DEFAULT_REVIEW_FILTERS, sort: "highest" });
    expect(highest[0].stars).toBe(5);
    for (let i = 1; i < highest.length; i += 1) expect(highest[i].stars).toBeLessThanOrEqual(highest[i - 1].stars);
    const newest = filterReviews(allReviews, DEFAULT_REVIEW_FILTERS);
    for (let i = 1; i < newest.length; i += 1) expect(newest[i].date <= newest[i - 1].date).toBe(true);
  });

  it("综合评分、星级分布与含视频数由数据现算", () => {
    const summary = computeReviewSummary(allReviews);
    expect(summary).toEqual({ count: 217, average: 4.38, distribution: { 1: 4, 2: 8, 3: 22, 4: 51, 5: 132 }, withVideo: 31 });
    expect(REVIEW_SUMMARY).toEqual(summary);
  });
});
