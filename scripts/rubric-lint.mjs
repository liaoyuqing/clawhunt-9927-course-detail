import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const text = readFileSync(join(ROOT, "rubric", "rubric.md"), "utf8");

const SUBJECTIVE = [
  "美观", "流畅", "好看", "优雅", "大气", "现代感", "高级感", "精致", "简洁", "清爽",
  "舒适", "友好", "直观", "易用", "合理", "良好", "优秀", "专业", "协调", "和谐",
  "丰富", "生动", "惊艳", "细腻", "质感", "漂亮", "高大上",
];

const headingPattern = /^### ((?:V|F|Q)\d+)\b[^\n]*$/gm;
const headings = [...text.matchAll(headingPattern)];
const criteria = headings.map((match, index) => {
  const start = match.index + match[0].length;
  const end = index + 1 < headings.length ? headings[index + 1].index : text.length;
  const body = text.slice(start, end);
  return { id: match[1], heading: match[0].replace(/^### /, ""), body };
});

const REQUIRED_FIELDS = ["达标条件（是）：", "判定方法：", "证据要求：", "反例（否）："];
const missing = [];
for (const item of criteria) {
  for (const field of REQUIRED_FIELDS) {
    const simple = item.body.split("\n").some((line) => line.startsWith("- " + field) && line.slice(field.length + 2).trim().length > 0);
    if (!simple) missing.push({ id: item.id, field });
  }
}

const ids = criteria.map((item) => item.id);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
const counts = {
  V: ids.filter((id) => id.startsWith("V")).length,
  F: ids.filter((id) => id.startsWith("F")).length,
  Q: ids.filter((id) => id.startsWith("Q")).length,
};
const expected = { V: 6, F: 10, Q: 6 };
const subjectiveHits = [];
for (const word of SUBJECTIVE) {
  if (text.includes(word)) subjectiveHits.push(word);
}

const problems = [];
if (criteria.length !== 22) problems.push(`criterion count ${criteria.length} != 22`);
for (const group of ["V", "F", "Q"]) {
  if (counts[group] !== expected[group]) problems.push(`group ${group} count ${counts[group]} != ${expected[group]}`);
}
if (duplicates.length > 0) problems.push(`duplicate ids: ${[...new Set(duplicates)].join(", ")}`);
if (missing.length > 0) problems.push(`missing fields: ${missing.map((m) => m.id + "/" + m.field).join(", ")}`);
if (subjectiveHits.length > 0) problems.push(`subjective words: ${subjectiveHits.join(", ")}`);

console.log(`criteria: total=${criteria.length} visual=${counts.V} functional=${counts.F} quantitative=${counts.Q}`);
console.log(`22 criteria, ${subjectiveHits.length} subjective, ${missing.length} missing-method`);
if (problems.length > 0) {
  console.error("rubric lint FAILED: " + problems.join(" | "));
  process.exit(1);
}
console.log("rubric lint OK");
