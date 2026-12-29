import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const problems = [];
const checksumText = readFileSync(join(ROOT, "inputs", "checksums.sha256"), "utf8");
const provChecksumText = readFileSync(join(ROOT, "provenance", "checksums.sha256"), "utf8");
if (checksumText !== provChecksumText) problems.push("provenance/checksums.sha256 differs from inputs/checksums.sha256");

const lines = checksumText.split(/\r?\n/).filter(Boolean);
const listed = new Map();
let ok = 0;
for (const line of lines) {
  const matched = /^([0-9a-f]{64})  (.+)$/.exec(line);
  if (!matched) { problems.push("bad checksum line: " + line.slice(0, 80)); continue; }
  const [, expected, path] = matched;
  listed.set(path, expected);
  if (!existsSync(join(ROOT, path))) { problems.push("missing file: " + path); continue; }
  const actual = createHash("sha256").update(readFileSync(join(ROOT, path))).digest("hex");
  if (actual !== expected) problems.push(`sha256 mismatch: ${path}`);
  else ok += 1;
}

const csvText = readFileSync(join(ROOT, "provenance", "sources.csv"), "utf8");
function parseCsvLine(line) {
  const fields = [];
  let current = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (quoted) {
      if (char === '"' && line[i + 1] === '"') { current += '"'; i += 1; }
      else if (char === '"') quoted = false;
      else current += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") { fields.push(current); current = ""; }
    else current += char;
  }
  fields.push(current);
  return fields;
}
const csvLines = csvText.split(/\r?\n/).filter(Boolean);
if (csvLines[0] !== "path,sha256,author,date,license,origin") problems.push("sources.csv header unexpected");
const csvMap = new Map();
for (const line of csvLines.slice(1)) {
  const [path, sha] = parseCsvLine(line);
  if (!path || !sha) problems.push("bad sources.csv row: " + line.slice(0, 80));
  else csvMap.set(path, sha);
}
for (const [path, expected] of listed) {
  // sources.csv 不能列出自己的哈希（自引用），校验时跳过这一行。
  if (path === "provenance/sources.csv") continue;
  if (!csvMap.has(path)) problems.push("not listed in sources.csv: " + path);
  else if (csvMap.get(path) !== expected) problems.push("sources.csv sha256 differs: " + path);
}

const provenanceText = readFileSync(join(ROOT, "provenance", "PROVENANCE.md"), "utf8");
const inputProvenanceText = readFileSync(join(ROOT, "inputs", "PROVENANCE.md"), "utf8");
if (provenanceText !== inputProvenanceText) problems.push("inputs/PROVENANCE.md differs from provenance/PROVENANCE.md");
for (const phrase of ["AI 模型训练", "改写加工", "CC BY 4.0", "MIT", "虚构", "sha256"]) {
  if (!provenanceText.includes(phrase)) problems.push("PROVENANCE.md missing phrase: " + phrase);
}

if (problems.length > 0) {
  console.error("provenance check FAILED: " + problems.join(" | "));
  process.exit(1);
}
console.log(`${ok} files OK`);
console.log(`provenance OK: ${listed.size} checksummed files, ${csvMap.size} sources.csv rows, licenses MIT + CC-BY-4.0, training/evaluation/modification allowed`);
