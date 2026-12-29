export interface InvoiceInput {
  title: string;
  taxId: string;
  email: string;
}

export type InvoiceErrors = Partial<Record<keyof InvoiceInput, string>>;
export const INVOICE_FIELDS: (keyof InvoiceInput)[] = ["title", "taxId", "email"];
export const INVOICE_FIELD_LABELS: Record<keyof InvoiceInput, string> = {
  title: "发票抬头",
  taxId: "税号",
  email: "接收邮箱",
};

export function normalizeTaxId(value: string): string {
  return value.replace(/\s+/g, "").toUpperCase();
}

const TAX_ID_PATTERN = /^(?:[A-Z0-9]{15}|[A-Z0-9]{18}|[A-Z0-9]{20})$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateInvoice(input: InvoiceInput): InvoiceErrors {
  const errors: InvoiceErrors = {};
  const title = input.title.trim();
  if (title.length < 2 || title.length > 60) errors.title = "发票抬头需为 2–60 个字符";
  if (!TAX_ID_PATTERN.test(normalizeTaxId(input.taxId))) errors.taxId = "税号需为 15、18 或 20 位大写字母与数字";
  if (!EMAIL_PATTERN.test(input.email.trim())) errors.email = "请输入合法的接收邮箱";
  return errors;
}

/** 按字段顺序返回第一个错误字段，用于焦点定位。 */
export function firstErrorField(errors: InvoiceErrors): keyof InvoiceInput | null {
  return INVOICE_FIELDS.find((field) => Boolean(errors[field])) ?? null;
}
