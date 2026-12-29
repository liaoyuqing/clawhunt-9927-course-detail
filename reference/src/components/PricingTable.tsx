import { ENTERPRISE_TIERS, type IndividualPricing } from "../lib/pricing";
import { formatDeadline, formatYuan } from "../lib/format";

interface PricingTableProps {
  pricing: IndividualPricing;
}

/** 五档报价：个人 1 人档 + 企业 5/10/20/50 人四档。 */
export default function PricingTable({ pricing }: PricingTableProps) {
  return (
    <ul className="pricing-grid" data-testid="pricing-table" aria-label="五档报价">
      <li className="pricing-card pricing-card--individual">
        <p className="pricing-card__label">个人 1 人</p>
        <p className="pricing-card__price">{formatYuan(pricing.priceCents)}</p>
        <p className="pricing-card__meta">
          {pricing.isEarlyBird ? "早鸟价" : "标准价"}
          {pricing.isEarlyBird ? `（标准价 ${formatYuan(pricing.regularPriceCents)}）` : ""}
        </p>
        <p className="pricing-card__note">
          {pricing.isEarlyBird
            ? `早鸟截至 ${formatDeadline(pricing.deadlineIso)}`
            : "当前按标准价报名，后续班期可咨询课程顾问"}
        </p>
      </li>
      {ENTERPRISE_TIERS.map((tier) => (
        <li key={tier.people} className="pricing-card">
          <p className="pricing-card__label">{tier.label} · {tier.people} 人</p>
          <p className="pricing-card__price">{formatYuan(tier.pricePerPersonCents)}<span>/人</span></p>
          <p className="pricing-card__meta">总价 {formatYuan(tier.pricePerPersonCents * tier.people)}</p>
          <p className="pricing-card__note">企业整档价，不叠加早鸟</p>
        </li>
      ))}
    </ul>
  );
}
