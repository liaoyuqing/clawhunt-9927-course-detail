import { describe, expect, it } from "vitest";
import { firstErrorField, normalizeTaxId, validateInvoice } from "./invoice";

describe("发票三字段校验", () => {
  it("合法抬头、15/18/20 位税号与邮箱通过；税号先自动去空格并转大写", () => {
    expect(normalizeTaxId(" 91330100ma2abcde12 ")).toBe("91330100MA2ABCDE12");
    for (const taxId of ["123456789012345", "91330100MA2ABCDE12", "12345678901234567890"]) {
      expect(validateInvoice({ title: "岭风（虚构）能源科技有限公司", taxId, email: "finance@example.test" })).toEqual({});
    }
  });

  it("非法字段逐项报错，并按 抬头 → 税号 → 邮箱 的顺序返回首个错误字段", () => {
    const empty = validateInvoice({ title: "", taxId: "", email: "" });
    expect(empty.title).toBe("发票抬头需为 2–60 个字符");
    expect(empty.taxId).toBe("税号需为 15、18 或 20 位大写字母与数字");
    expect(empty.email).toBe("请输入合法的接收邮箱");
    expect(firstErrorField(empty)).toBe("title");
    const shortTax = validateInvoice({ title: "海风运维", taxId: "12345", email: "ops@example.test" });
    expect(firstErrorField(shortTax)).toBe("taxId");
    const badEmail = validateInvoice({ title: "海风运维", taxId: "123456789012345", email: "ops@example" });
    expect(firstErrorField(badEmail)).toBe("email");
    expect(firstErrorField({})).toBeNull();
  });
});
