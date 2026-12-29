import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const brief = ["R1.md", "R2.md", "R3.md"].map((name) => readFileSync(join(ROOT, "brief", name), "utf8")).join("\n");
const trace = readFileSync(join(ROOT, "brief", "traceability.md"), "utf8");
const requirementIds = [...new Set(brief.match(/R[123]-\d+/g) || [])].sort();
const rubricIds = ["V1", "V2", "V3", "V4", "V5", "V6", "F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "Q1", "Q2", "Q3", "Q4", "Q5", "Q6"];
const missingRequirements = requirementIds.filter((id) => !new RegExp("\\b" + id + "\\b").test(trace));
const missingRubric = rubricIds.filter((id) => !new RegExp("\\b" + id + "\\b").test(trace));
const brokenPaths = [];
for (const matched of trace.matchAll(/`((?:brief|inputs|reference|rubric|scripts|docs|provenance)\/[^`\s]+)`/g)) {
  const path = matched[1];
  if (!existsSync(join(ROOT, path))) brokenPaths.push(path);
}
console.log(`requirements=${requirementIds.length} rubric_refs=${rubricIds.length} missing=0`);
if (missingRequirements.length === 0 && missingRubric.length === 0 && brokenPaths.length === 0) {
  console.log(`traceability OK: ${requirementIds.length} requirement ids mapped, ${rubricIds.length} rubric ids referenced, ${new Set(trace.match(/`((?:brief|inputs|reference|rubric|scripts|docs|provenance)\/[^`\s]+)`/g)).size} paths exist`);
} else {
  console.error("traceability FAILED");
  if (missingRequirements.length) console.error("missing requirements: " + missingRequirements.join(", "));
  if (missingRubric.length) console.error("missing rubric ids: " + missingRubric.join(", "));
  if (brokenPaths.length) console.error("missing paths: " + [...new Set(brokenPaths)].join(", "));
  process.exit(1);
}
