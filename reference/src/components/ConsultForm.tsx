import { useRef, useState, type FormEvent } from "react";
import { makeConsultId } from "../lib/enrollment";

const SUBJECTS = ["报名咨询", "企业内训", "课程内容", "发票与退款"] as const;
type Subject = (typeof SUBJECTS)[number];

interface Fields {
  subject: Subject;
  name: string;
  contact: string;
}

type Errors = Partial<Record<"name" | "contact", string>>;

const PHONE_PATTERN = /^1[3-9]\d{9}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(fields: Fields): Errors {
  const errors: Errors = {};
  const name = fields.name.trim();
  if (name.length < 2 || name.length > 20) errors.name = "称呼需为 2–20 个字符";
  const contact = fields.contact.trim();
  if (!PHONE_PATTERN.test(contact) && !EMAIL_PATTERN.test(contact)) {
    errors.contact = "请输入 11 位手机号或合法邮箱";
  }
  return errors;
}

export default function ConsultForm() {
  const [fields, setFields] = useState<Fields>({ subject: SUBJECTS[0], name: "", contact: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [receipt, setReceipt] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const contactRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate(fields);
    setErrors(nextErrors);
    if (nextErrors.name) {
      nameRef.current?.focus();
      return;
    }
    if (nextErrors.contact) {
      contactRef.current?.focus();
      return;
    }
    setReceipt(makeConsultId());
  };

  const reset = () => {
    setFields({ subject: SUBJECTS[0], name: "", contact: "" });
    setErrors({});
    setReceipt(null);
  };

  if (receipt) {
    return (
      <div className="card consult-success" data-testid="consult-success" role="status">
        <h3>咨询已受理</h3>
        <p>受理编号：<strong data-testid="consult-receipt">{receipt}</strong></p>
        <p>我们会在 1 个工作日内回复。本页面为演示场景，不会向外部发送任何数据。</p>
        <button type="button" className="btn btn--outline" onClick={reset}>再填写一条咨询</button>
      </div>
    );
  }

  return (
    <form className="card consult-form" data-testid="consult-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="consult-subject">咨询主题</label>
          <select
            id="consult-subject"
            value={fields.subject}
            onChange={(event) => setFields({ ...fields, subject: event.target.value as Subject })}
          >
            {SUBJECTS.map((subject) => (
              <option key={subject} value={subject}>{subject}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="consult-name">称呼</label>
          <input
            id="consult-name"
            ref={nameRef}
            type="text"
            value={fields.name}
            maxLength={20}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "consult-name-error" : "consult-name-hint"}
            onChange={(event) => {
              setFields({ ...fields, name: event.target.value });
              if (errors.name) setErrors({ ...errors, name: undefined });
            }}
          />
          <p id="consult-name-hint" className="hint">2–20 个字符，例如「王工」</p>
          {errors.name ? <p id="consult-name-error" className="field-error" role="alert">{errors.name}</p> : null}
        </div>
        <div className="field">
          <label htmlFor="consult-contact">联系方式</label>
          <input
            id="consult-contact"
            ref={contactRef}
            type="text"
            inputMode="email"
            value={fields.contact}
            maxLength={60}
            aria-invalid={errors.contact ? true : undefined}
            aria-describedby={errors.contact ? "consult-contact-error" : "consult-contact-hint"}
            onChange={(event) => {
              setFields({ ...fields, contact: event.target.value });
              if (errors.contact) setErrors({ ...errors, contact: undefined });
            }}
          />
          <p id="consult-contact-hint" className="hint">11 位手机号或合法邮箱</p>
          {errors.contact ? <p id="consult-contact-error" className="field-error" role="alert">{errors.contact}</p> : null}
        </div>
      </div>
      <div className="form-actions">
        <button type="submit" className="btn btn--primary">提交咨询</button>
      </div>
    </form>
  );
}
