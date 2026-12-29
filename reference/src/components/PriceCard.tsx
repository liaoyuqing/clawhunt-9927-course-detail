import { Link } from "react-router-dom";
import { ENTERPRISE_TIERS, type IndividualPricing } from "../lib/pricing";
import { formatDeadline, formatYuan } from "../lib/format";

interface PriceCardProps {
  pricing: IndividualPricing;
}

export default function PriceCard({ pricing }: PriceCardProps) {
  return (
    <aside className="price-card" aria-label="个人报名价格" data-testid="price-card">
      <p className="price-card__label">个人报名 · {pricing.label}</p>
      <div className="price-card__row">
        <span className="price-card__amount" data-testid="price-amount">{formatYuan(pricing.priceCents)}</span>
        {pricing.isEarlyBird ? (
          <span className="price-card__regular" data-testid="price-regular">{formatYuan(pricing.regularPriceCents)}</span>
        ) : null}
      </div>
      {pricing.isEarlyBird ? (
        <p className="price-card__note" data-testid="early-bird-note">
          早鸟价截至 {formatDeadline(pricing.deadlineIso)}，截止后恢复 {formatYuan(pricing.regularPriceCents)}
        </p>
      ) : (
        <p className="price-card__note" data-testid="standard-note">
          当前标准价 {formatYuan(pricing.priceCents)}；后续班期安排可咨询课程顾问。
        </p>
      )}
      <hr className="price-card__divider" />
      <p className="price-card__sub">企业团购（不与早鸟叠加）</p>
      <ul className="tier-chips">
        {ENTERPRISE_TIERS.map((tier) => (
          <li key={tier.people}>
            <strong>{tier.people} 人</strong>
            <span>{formatYuan(tier.pricePerPersonCents)}/人</span>
          </li>
        ))}
      </ul>
      <Link to="/enterprise?step=1" className="btn btn--primary btn--block">进入企业团购并报名</Link>
      <p className="price-card__fine">7 天冷静期 · 发票三字段：抬头 / 税号 / 邮箱</p>
    </aside>
  );
}
