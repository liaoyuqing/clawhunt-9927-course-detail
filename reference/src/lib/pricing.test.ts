import { describe, expect, it } from "vitest";
import {
  EARLY_BIRD_DEADLINE_MS,
  ENTERPRISE_TIERS,
  INVALID_PEOPLE_MESSAGE,
  individualPricing,
  quoteEnterprise,
} from "./pricing";

describe("个人价与早鸟切换", () => {
  it("截止前 1 秒显示早鸟价 1480 元与早鸟标签", () => {
    const pricing = individualPricing(EARLY_BIRD_DEADLINE_MS - 1000);
    expect(pricing.isEarlyBird).toBe(true);
    expect(pricing.priceCents).toBe(148000);
    expect(pricing.label).toBe("早鸟价");
  });

  it("截止时刻本身仍算早鸟，截止后 1 毫秒恢复标准价 1680 元", () => {
    const atDeadline = individualPricing(EARLY_BIRD_DEADLINE_MS);
    expect(atDeadline.isEarlyBird).toBe(true);
    expect(atDeadline.priceCents).toBe(148000);
    const afterDeadline = individualPricing(EARLY_BIRD_DEADLINE_MS + 1);
    expect(afterDeadline.isEarlyBird).toBe(false);
    expect(afterDeadline.priceCents).toBe(168000);
    expect(afterDeadline.label).toBe("标准价");
  });
});

describe("企业团购报价", () => {
  it("四个整档的单价与总价正确", () => {
    expect(ENTERPRISE_TIERS.map((tier) => [tier.people, tier.pricePerPersonCents])).toEqual([
      [5, 128000],
      [10, 118000],
      [20, 108000],
      [50, 98000],
    ]);
    expect(quoteEnterprise(5)).toEqual({ valid: true, people: 5, pricePerPersonCents: 128000, totalCents: 640000, tierLabel: "5 人档" });
    expect(quoteEnterprise(10)).toEqual({ valid: true, people: 10, pricePerPersonCents: 118000, totalCents: 1180000, tierLabel: "10 人档" });
    expect(quoteEnterprise(20)).toEqual({ valid: true, people: 20, pricePerPersonCents: 108000, totalCents: 2160000, tierLabel: "20 人档" });
    expect(quoteEnterprise(50)).toEqual({ valid: true, people: 50, pricePerPersonCents: 98000, totalCents: 4900000, tierLabel: "50 人档" });
  });

  it("非档位人数 7、0、9.5、100 返回字段级错误且不生成报价", () => {
    for (const people of [7, 0, 9.5, 100]) {
      const quote = quoteEnterprise(people);
      expect(quote.valid).toBe(false);
      if (!quote.valid) expect(quote.error).toBe(INVALID_PEOPLE_MESSAGE);
    }
    expect(INVALID_PEOPLE_MESSAGE).toBe("可选人数为 5、10、20、50");
  });
});
