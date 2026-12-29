import type { InvoiceInput } from "./invoice";

export interface EnrollmentDraft {
  people: number;
  invoice: InvoiceInput;
}

export const DRAFT_KEY = "lingfeng.9927.enrollment-draft.v1";

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function defaultStorage(): StorageLike | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function loadDraft(storage: StorageLike | null = defaultStorage()): EnrollmentDraft | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<EnrollmentDraft>;
    if (typeof parsed?.people !== "number" || !parsed.invoice) return null;
    const { title, taxId, email } = parsed.invoice;
    if (typeof title !== "string" || typeof taxId !== "string" || typeof email !== "string") return null;
    return { people: parsed.people, invoice: { title, taxId, email } };
  } catch {
    return null;
  }
}

export function saveDraft(draft: EnrollmentDraft, storage: StorageLike | null = defaultStorage()): void {
  if (!storage) return;
  try {
    storage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // 存储不可用（隐私模式或配额已满）时忽略，不影响页面流程。
  }
}

export function clearDraft(storage: StorageLike | null = defaultStorage()): void {
  if (!storage) return;
  try {
    storage.removeItem(DRAFT_KEY);
  } catch {
    // 忽略存储异常。
  }
}
