import plansJson from "../data/plans.json";

export interface IndividualPricing {
  isEarlyBird: boolean;
  priceCents: number;
  regularPriceCents: number;
  label: "早鸟价" | "标准价";
  deadlineIso: string;
  deadlineMs: number;
}

export const EARLY_BIRD_DEADLINE_ISO = plansJson.individual.earlyBirdDeadline;
export const EARLY_BIRD_DEADLINE_MS = Date.parse(EARLY_BIRD_DEADLINE_ISO);

/** 截止时刻本身仍算早鸟（<=），之后 1 毫秒起恢复标准价。 */
export function individualPricing(asOfMs: number = Date.now()): IndividualPricing {
  const isEarlyBird = asOfMs <= EARLY_BIRD_DEADLINE_MS;
  return {
    isEarlyBird,
    priceCents: isEarlyBird ? plansJson.individual.earlyBirdPriceCents : plansJson.individual.regularPriceCents,
    regularPriceCents: plansJson.individual.regularPriceCents,
    label: isEarlyBird ? "早鸟价" : "标准价",
    deadlineIso: EARLY_BIRD_DEADLINE_ISO,
    deadlineMs: EARLY_BIRD_DEADLINE_MS,
  };
}

export interface EnterpriseTier {
  people: number;
  pricePerPersonCents: number;
  label: string;
}

export const ENTERPRISE_TIERS: EnterpriseTier[] = plansJson.enterprise.tiers as EnterpriseTier[];
export const ALLOWED_PEOPLE: number[] = plansJson.enterprise.allowedPeople as number[];
export const INVALID_PEOPLE_MESSAGE = "可选人数为 5、10、20、50";

export type Quote =
  | { valid: true; people: number; pricePerPersonCents: number; totalCents: number; tierLabel: string }
  | { valid: false; error: string };

export function tierForPeople(people: number): EnterpriseTier | undefined {
  return ENTERPRISE_TIERS.find((tier) => tier.people === people);
}

export function isValidPeople(people: number): boolean {
  return ALLOWED_PEOPLE.includes(people);
}

/** 企业团购报价：只接受 5/10/20/50 整档；其他人数返回字段级错误，不生成报价。 */
export function quoteEnterprise(people: number): Quote {
  const tier = tierForPeople(people);
  if (!tier) return { valid: false, error: INVALID_PEOPLE_MESSAGE };
  return {
    valid: true,
    people,
    pricePerPersonCents: tier.pricePerPersonCents,
    totalCents: tier.pricePerPersonCents * people,
    tierLabel: tier.label,
  };
}

export const REFUND_RULE = plansJson.refund;
export const INVOICE_RULE = plansJson.invoice;
export const PRICING_TABLE = plansJson.pricingTable;
