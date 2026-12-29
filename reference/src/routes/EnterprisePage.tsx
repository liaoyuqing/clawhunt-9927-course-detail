import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PricingTable from "../components/PricingTable";
import { clearDraft, loadDraft, saveDraft } from "../lib/draft";
import { makeEnrollmentId } from "../lib/enrollment";
import { formatDateCn, formatDeadline, formatYuan } from "../lib/format";
import {
  INVOICE_FIELD_LABELS,
  firstErrorField,
  normalizeTaxId,
  validateInvoice,
  type InvoiceErrors,
  type InvoiceInput,
} from "../lib/invoice";
import {
  EARLY_BIRD_DEADLINE_ISO,
  ENTERPRISE_TIERS,
  INVALID_PEOPLE_MESSAGE,
  REFUND_RULE,
  individualPricing,
  isValidPeople,
  quoteEnterprise,
} from "../lib/pricing";

type Step = 1 | 2 | 3;

const FIELD_ORDER: (keyof InvoiceInput)[] = ["title", "taxId", "email"];
const FIELD_HINTS: Record<keyof InvoiceInput, string> = {
  title: "2–60 个字符，将显示在发票上",
  taxId: "15、18 或 20 位大写字母与数字",
  email: "电子发票将发送到这个邮箱",
};

interface SubmittedInfo {
  id: string;
  people: number;
  totalCents: number;
  title: string;
  taxId: string;
  email: string;
}

export default function EnterprisePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [initialDraft] = useState(() => loadDraft());
  const pricing = individualPricing();

  const rawPeopleParam = searchParams.get("people");
  const parsedPeopleParam = rawPeopleParam !== null && /^\d+$/.test(rawPeopleParam) ? Number(rawPeopleParam) : NaN;
  const initialPeople = isValidPeople(parsedPeopleParam)
    ? parsedPeopleParam
    : initialDraft && isValidPeople(initialDraft.people)
      ? initialDraft.people
      : 10;

  const [peopleInput, setPeopleInput] = useState<string>(rawPeopleParam !== null ? rawPeopleParam : String(initialPeople));
  const [signupPeople, setSignupPeople] = useState<number>(initialPeople);
  const [invoice, setInvoice] = useState<InvoiceInput>(initialDraft?.invoice ?? { title: "", taxId: "", email: "" });
  const [errors, setErrors] = useState<InvoiceErrors>({});
  const [restored] = useState<boolean>(Boolean(initialDraft));
  const [hasEdited, setHasEdited] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedInfo | null>(null);

  const stepParam = Number(searchParams.get("step"));
  const step: Step = stepParam === 2 || stepParam === 3 ? stepParam : 1;

  const titleRef = useRef<HTMLInputElement>(null);
  const taxIdRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const fieldRefs = { title: titleRef, taxId: taxIdRef, email: emailRef };
  const headingRef = useRef<HTMLHeadingElement>(null);
  const pendingFocusRef = useRef<keyof InvoiceInput | null>(null);
  const previousStepRef = useRef<Step>(step);

  const trimmedPeople = peopleInput.trim();
  const parsedPeople = /^\d+$/.test(trimmedPeople) ? Number(trimmedPeople) : NaN;
  const quote = quoteEnterprise(parsedPeople);
  const signupQuote = quoteEnterprise(signupPeople);
  const signupUnitCents = signupQuote.valid ? signupQuote.pricePerPersonCents : 0;
  const signupTotalCents = signupQuote.valid ? signupQuote.totalCents : 0;
  const signupTierLabel = signupQuote.valid ? signupQuote.tierLabel : "未选择档位";

  const writeParams = (mutate: (params: URLSearchParams) => void) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      mutate(next);
      return next;
    }, { replace: true });
  };

  const setStep = (next: Step) => {
    writeParams((params) => {
      params.set("step", String(next));
      if (isValidPeople(signupPeople)) params.set("people", String(signupPeople));
    });
  };

  const choosePeople = (people: number) => {
    if (!isValidPeople(people)) return;
    setSignupPeople(people);
    setPeopleInput(String(people));
    setHasEdited(true);
    writeParams((params) => {
      params.set("people", String(people));
      params.set("step", String(step));
    });
  };

  const handlePeopleInput = (value: string) => {
    setPeopleInput(value);
    const numeric = /^\d+$/.test(value.trim()) ? Number(value.trim()) : NaN;
    writeParams((params) => {
      if (isValidPeople(numeric)) params.set("people", String(numeric));
      else params.delete("people");
    });
    if (isValidPeople(numeric)) {
      setSignupPeople(numeric);
      setHasEdited(true);
    }
  };

  const updateInvoice = (field: keyof InvoiceInput, value: string) => {
    const nextValue = field === "taxId" ? normalizeTaxId(value) : value;
    setInvoice((previous) => ({ ...previous, [field]: nextValue }));
    setErrors((previous) => (previous[field] ? { ...previous, [field]: undefined } : previous));
    setHasEdited(true);
  };

  const goNextFromStep1 = () => {
    setErrors({});
    setStep(2);
  };

  const goNextFromStep2 = () => {
    const nextErrors = validateInvoice(invoice);
    setErrors(nextErrors);
    const first = firstErrorField(nextErrors);
    if (first) {
      pendingFocusRef.current = first;
      return;
    }
    setStep(3);
  };

  const goBack = () => setStep(step === 3 ? 2 : 1);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step === 1) {
      goNextFromStep1();
      return;
    }
    if (step === 2) {
      goNextFromStep2();
      return;
    }
    if (!isValidPeople(signupPeople)) {
      setStep(1);
      return;
    }
    const nextErrors = validateInvoice(invoice);
    const first = firstErrorField(nextErrors);
    if (first) {
      setErrors(nextErrors);
      pendingFocusRef.current = first;
      setStep(2);
      return;
    }
    const finalQuote = quoteEnterprise(signupPeople);
    if (!finalQuote.valid) return;
    const id = makeEnrollmentId();
    clearDraft();
    setSubmitted({
      id,
      people: signupPeople,
      totalCents: finalQuote.totalCents,
      title: invoice.title.trim(),
      taxId: normalizeTaxId(invoice.taxId),
      email: invoice.email.trim(),
    });
    setHasEdited(false);
    setErrors({});
  };

  const resetSignup = () => {
    setSubmitted(null);
    setInvoice({ title: "", taxId: "", email: "" });
    setErrors({});
    setSignupPeople(10);
    setPeopleInput("10");
    setHasEdited(false);
    clearDraft();
    writeParams((params) => {
      params.set("step", "1");
      params.set("people", "10");
    });
  };

  useEffect(() => {
    if (submitted || !hasEdited) return;
    saveDraft({ people: signupPeople, invoice });
  }, [submitted, hasEdited, signupPeople, invoice]);

  useEffect(() => {
    if (previousStepRef.current !== step) {
      previousStepRef.current = step;
      headingRef.current?.focus();
    }
  }, [step]);

  useEffect(() => {
    const pending = pendingFocusRef.current;
    if (pending && step === 2) {
      pendingFocusRef.current = null;
      fieldRefs[pending].current?.focus();
    }
  }, [step, errors]);

  return (
    <div className="page" data-testid="page-enterprise">
      <header className="page-head">
        <p className="eyebrow">企业团购</p>
        <h1>按团队规模选档，三步入报名</h1>
        <p className="section__lead">
          企业团购按 5、10、20、50 人四个整档报价，不叠加早鸟价；发票三字段为发票抬头、税号、接收邮箱。
        </p>
      </header>

      <section className="section section--tight" aria-labelledby="pricing-title">
        <h2 id="pricing-title">五档报价</h2>
        <PricingTable pricing={pricing} />
      </section>

      <section className="section" aria-labelledby="quote-title">
        <form className="card quote-calculator" aria-labelledby="quote-title" onSubmit={(event) => event.preventDefault()} noValidate>
          <h2 id="quote-title">企业团购报价器</h2>
          <div className="quote-calculator__row">
            <div className="field">
              <label htmlFor="quote-people">参训人数</label>
              <input
                id="quote-people"
                data-testid="quote-people"
                type="number"
                min={1}
                max={50}
                step={1}
                inputMode="numeric"
                value={peopleInput}
                aria-invalid={quote.valid ? undefined : true}
                aria-describedby={quote.valid ? "quote-hint" : "quote-error"}
                onChange={(event) => handlePeopleInput(event.target.value)}
              />
              <p id="quote-hint" className="hint">只接受 5、10、20、50 四个整档；输入其他人数不会生成报价。</p>
              {!quote.valid ? <p id="quote-error" className="field-error" role="alert" data-testid="quote-error">{INVALID_PEOPLE_MESSAGE}</p> : null}
            </div>
            <div className="quote-calculator__result" aria-live="polite">
              {quote.valid ? (
                <div data-testid="quote-result">
                  <p className="quote-result__line">
                    <strong>{quote.tierLabel}</strong>：{formatYuan(quote.pricePerPersonCents)}/人 × {quote.people} 人 =
                  </p>
                  <p className="quote-result__total" data-testid="quote-total">{formatYuan(quote.totalCents)}</p>
                  <p className="hint">企业档不叠加早鸟价；总价已按整档计算。</p>
                </div>
              ) : (
                <p className="hint" data-testid="quote-empty">调整人数后才会生成报价。</p>
              )}
            </div>
          </div>
        </form>
      </section>

      <section className="section" aria-labelledby="signup-title">
        <div className="card signup-card" id="signup">
          <h2 id="signup-title">多步骤报名</h2>
          {restored && !submitted ? <p className="notice" data-testid="draft-restored">已恢复上次报名草稿</p> : null}

          {submitted ? (
            <div className="signup-success" data-testid="signup-success" role="status">
              <h3>报名成功（演示场景，不含支付）</h3>
              <dl className="summary-list">
                <dt>报名编号</dt><dd><strong data-testid="enrollment-id">{submitted.id}</strong></dd>
                <dt>参训人数</dt><dd>{submitted.people} 人</dd>
                <dt>总价</dt><dd>{formatYuan(submitted.totalCents)}</dd>
                <dt>发票抬头</dt><dd>{submitted.title}</dd>
                <dt>税号</dt><dd>{submitted.taxId}</dd>
                <dt>接收邮箱</dt><dd>{submitted.email}</dd>
              </dl>
              <p>7 天冷静期内可无理由申请全额退款；电子发票将发送到预留邮箱。本页面不联网、不发起支付。</p>
              <button type="button" className="btn btn--outline" onClick={resetSignup}>重新填写一份报名</button>
            </div>
          ) : (
            <>
              <ol className="stepper" aria-label="报名步骤">
                {[1, 2, 3].map((item) => (
                  <li key={item} aria-current={step === item ? "step" : undefined} data-testid={`step-indicator-${item}`}>
                    {item}. {item === 1 ? "选择人数与档位" : item === 2 ? "填写发票信息" : "确认并提交"}
                  </li>
                ))}
              </ol>
              <form className="signup-form" onSubmit={handleSubmit} noValidate aria-labelledby="signup-title">
                {step === 1 ? (
                  <div data-testid="signup-step-1">
                    <h3 ref={headingRef} tabIndex={-1} className="step-heading" data-testid="step-heading">第 1 步：选择人数与档位</h3>
                    <fieldset className="tier-fieldset">
                      <legend>参训人数（企业整档）</legend>
                      <div className="tier-options">
                        {ENTERPRISE_TIERS.map((tier) => (
                          <label key={tier.people} className={signupPeople === tier.people ? "tier-option tier-option--active" : "tier-option"}>
                            <input
                              type="radio"
                              name="signup-people"
                              value={tier.people}
                              data-testid={`signup-people-${tier.people}`}
                              checked={signupPeople === tier.people}
                              onChange={() => choosePeople(tier.people)}
                            />
                            <span>
                              <strong>{tier.people} 人档</strong> · {formatYuan(tier.pricePerPersonCents)}/人 · 总价 {formatYuan(tier.pricePerPersonCents * tier.people)}
                            </span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <p className="hint">个人报名请回到 <Link to="/">课程概览</Link> 选择个人档（早鸟 1480 元 / 标准 1680 元）。</p>
                    <div className="form-actions">
                      <button type="submit" className="btn btn--primary" data-testid="signup-next-1">下一步：填写发票信息</button>
                    </div>
                  </div>
                ) : null}

                {step === 2 ? (
                  <div data-testid="signup-step-2">
                    <h3 ref={headingRef} tabIndex={-1} className="step-heading" data-testid="step-heading">第 2 步：填写发票信息</h3>
                    <p className="hint">当前档位：{signupTierLabel} · {formatYuan(signupUnitCents)}/人 · 总价 {formatYuan(signupTotalCents)}</p>
                    <div className="form-grid">
                      {FIELD_ORDER.map((field) => {
                        const fieldError = errors[field];
                        return (
                          <div className="field" key={field}>
                            <label htmlFor={`invoice-${field}`}>{INVOICE_FIELD_LABELS[field]}</label>
                            <input
                              id={`invoice-${field}`}
                              name={field}
                              ref={fieldRefs[field]}
                              type={field === "email" ? "email" : "text"}
                              value={invoice[field]}
                              maxLength={field === "title" ? 60 : field === "taxId" ? 20 : 80}
                              autoComplete="off"
                              aria-invalid={fieldError ? true : undefined}
                              aria-describedby={fieldError ? `invoice-${field}-error` : `invoice-${field}-hint`}
                              onChange={(event) => updateInvoice(field, event.target.value)}
                            />
                            <p id={`invoice-${field}-hint`} className="hint">{FIELD_HINTS[field]}</p>
                            {fieldError ? <p id={`invoice-${field}-error`} className="field-error" role="alert">{fieldError}</p> : null}
                          </div>
                        );
                      })}
                    </div>
                    <div className="form-actions">
                      <button type="button" className="btn btn--ghost" onClick={goBack} data-testid="signup-back-2">上一步</button>
                      <button type="submit" className="btn btn--primary" data-testid="signup-next-2">下一步：确认信息</button>
                    </div>
                  </div>
                ) : null}

                {step === 3 ? (
                  <div data-testid="signup-step-3">
                    <h3 ref={headingRef} tabIndex={-1} className="step-heading" data-testid="step-heading">第 3 步：确认并提交</h3>
                    <dl className="summary-list" data-testid="signup-summary">
                      <dt>参训人数</dt><dd>{signupPeople} 人（{signupTierLabel}）</dd>
                      <dt>单价</dt><dd>{formatYuan(signupUnitCents)}/人</dd>
                      <dt>总价</dt><dd data-testid="signup-total">{formatYuan(signupTotalCents)}</dd>
                      <dt>发票抬头</dt><dd>{invoice.title.trim() || "未填写"}</dd>
                      <dt>税号</dt><dd>{normalizeTaxId(invoice.taxId) || "未填写"}</dd>
                      <dt>接收邮箱</dt><dd>{invoice.email.trim() || "未填写"}</dd>
                    </dl>
                    <ul className="compliance-list">
                      <li>{REFUND_RULE.rule}</li>
                      <li>发票三字段：发票抬头、税号（15/18/20 位大写字母与数字）、接收邮箱。</li>
                      <li>企业档不叠加早鸟价。</li>
                      <li>提交只生成本地报名编号，不发起支付，也不向外部发送数据。</li>
                    </ul>
                    <div className="form-actions">
                      <button type="button" className="btn btn--ghost" onClick={goBack} data-testid="signup-back-3">上一步</button>
                      <button type="submit" className="btn btn--accent" data-testid="submit-enrollment">提交报名</button>
                    </div>
                  </div>
                ) : null}
              </form>
            </>
          )}
        </div>
      </section>

      <section className="section" aria-labelledby="rules-title">
        <div className="card rules-card">
          <h2 id="rules-title">报名与开票规则</h2>
          <ul className="compliance-list">
            <li>退款：{REFUND_RULE.rule}</li>
            <li>发票三字段：发票抬头、税号、接收邮箱；税号需为 15、18 或 20 位大写字母与数字。</li>
            <li>早鸟截止：{formatDeadline(EARLY_BIRD_DEADLINE_ISO)}；个人早鸟价 1480 元，标准价 1680 元。</li>
            <li>企业团购只接受 5、10、20、50 人整档，不叠加早鸟价。</li>
            <li>开课时间：{formatDateCn("2027-01-12")} 09:00（北京时间）；课程共 38 节、6 个模块、9 小时 40 分。</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
