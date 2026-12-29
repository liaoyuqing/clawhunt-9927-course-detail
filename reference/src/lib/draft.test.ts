import { describe, expect, it } from "vitest";
import { clearDraft, DRAFT_KEY, loadDraft, saveDraft } from "./draft";
import { makeConsultId, makeEnrollmentId } from "./enrollment";

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
    removeItem: (key: string) => { data.delete(key); },
  };
}

describe("报名草稿与编号", () => {
  it("草稿可写入、读回与清除；损坏数据与缺失字段读回 null", () => {
    const storage = memoryStorage();
    expect(loadDraft(storage)).toBeNull();
    const draft = { people: 10, invoice: { title: "海风运维（虚构）", taxId: "123456789012345678", email: "ops@example.test" } };
    saveDraft(draft, storage);
    expect(loadDraft(storage)).toEqual(draft);
    expect(storage.getItem(DRAFT_KEY)).toContain("海风运维");
    storage.setItem(DRAFT_KEY, "{broken");
    expect(loadDraft(storage)).toBeNull();
    storage.setItem(DRAFT_KEY, JSON.stringify({ people: 10, invoice: { title: "x" } }));
    expect(loadDraft(storage)).toBeNull();
    saveDraft(draft, storage);
    clearDraft(storage);
    expect(loadDraft(storage)).toBeNull();
  });

  it("报名编号 LF-YYYYMMDD-NNNN 与咨询编号 ZX-YYYYMMDD-NNNN 按北京时间生成", () => {
    expect(makeEnrollmentId(new Date("2026-12-28T18:00:00+08:00"), () => 0)).toBe("LF-20261228-0000");
    expect(makeEnrollmentId(new Date("2026-12-28T23:30:00Z"), () => 0.5)).toMatch(/^LF-20261229-[0-9A-Z]{4}$/);
    expect(makeEnrollmentId(new Date("2026-12-28T18:00:00+08:00"))).toMatch(/^LF-20261228-[0-9A-Z]{4}$/);
    expect(makeConsultId(new Date("2026-12-28T18:00:00+08:00"), () => 0.999)).toMatch(/^ZX-20261228-[0-9A-Z]{4}$/);
  });
});
