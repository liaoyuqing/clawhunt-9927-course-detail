import { existsSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const REQUIRED = {
  brief: [
    "brief/README.md", "brief/R1.md", "brief/R2.md", "brief/R3.md",
    "brief/business-rules.md", "brief/changes.md", "brief/traceability.md",
  ],
  inputs: [
    "inputs/course.json", "inputs/reviews.json", "inputs/faq.json", "inputs/plans.json",
    "inputs/design-tokens.json", "inputs/svg/hero-wireframe.svg",
    "inputs/svg/preview-player-states.svg", "inputs/svg/responsive-grid.svg",
    "inputs/PROVENANCE.md", "inputs/checksums.sha256",
  ],
  reference: [
    "reference/README.md", "reference/package.json", "reference/package-lock.json",
    "reference/src/main.tsx", "reference/src/App.tsx", "reference/src/styles/app.css",
    "reference/public/media/preview-3min.mp4", "reference/public/media/preview-meta.json",
    "reference/scripts/verify.mjs", "reference/scripts/check-budget.mjs",
    "reference/scripts/smoke-preview.mjs", "reference/scripts/check-media.mjs",
  ],
  rubric: ["rubric/rubric.md"],
};
const EXTRA = [
  "README.md", "LICENSE", "LICENSE-CONTENT", "series-dedup.md",
  "project-meta.json", "series-registry.json",
  "provenance/PROVENANCE.md", "provenance/checksums.sha256", "provenance/sources.csv",
  "scripts/check-parts.mjs", "scripts/rubric-lint.mjs", "scripts/check-series.mjs",
  "scripts/check-provenance.mjs", "scripts/check-data.mjs", "scripts/check-traceability.mjs",
  "scripts/build-provenance.mjs", "scripts/generate-inputs.mjs", "scripts/generate-preview-video.mjs",
  "docs/rubric-selfcheck.md",
];

function countFiles(dir) {
  let count = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist" || entry.name === ".git") continue;
    const full = join(dir, entry.name);
    count += entry.isDirectory() ? countFiles(full) : 1;
  }
  return count;
}

let present = 0;
const missing = [];
for (const [part, files] of Object.entries(REQUIRED)) {
  const partMissing = files.filter((file) => !existsSync(join(ROOT, file)));
  if (partMissing.length === 0) present += 1;
  for (const file of partMissing) missing.push(file);
  const label = partMissing.length === 0 ? "OK" : "MISSING " + partMissing.join(", ");
  console.log(`${part}: ${label}`);
}
console.log(`${present}/4 parts present`);
for (const file of EXTRA) if (!existsSync(join(ROOT, file))) missing.push(file);
for (const part of Object.keys(REQUIRED)) {
  console.log(`files in ${part}/: ${countFiles(join(ROOT, part))}`);
}
if (missing.length > 0) {
  console.error("parts check FAILED, missing: " + missing.join(", "));
  process.exit(1);
}
console.log("parts check OK");
