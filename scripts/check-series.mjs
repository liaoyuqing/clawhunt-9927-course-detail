import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const meta = JSON.parse(readFileSync(join(ROOT, "project-meta.json"), "utf8"));
const registry = JSON.parse(readFileSync(join(ROOT, "series-registry.json"), "utf8"));
const shingleSize = registry.shingleSize;
const threshold = registry.threshold;

function normalize(text) {
  return String(text).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
}
function shingles(text, size) {
  const normalized = normalize(text);
  const set = new Set();
  if (normalized.length < size) { if (normalized) set.add(normalized); return set; }
  for (let i = 0; i + size <= normalized.length; i += 1) set.add(normalized.slice(i, i + size));
  return set;
}
function jaccard(a, b) {
  let intersection = 0;
  for (const item of a) if (b.has(item)) intersection += 1;
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

const ours = shingles(meta.profileText, shingleSize);
const conflicts = [];
console.log(`ours: scene=${meta.scene} level=${meta.level} topic=${meta.topic} shingles=${ours.size}`);
for (const item of registry.compared) {
  const theirs = shingles(item.profileText, shingleSize);
  const similarity = jaccard(ours, theirs);
  let sharedBrand = false;
  if (item.brand && meta.brand && item.brand === meta.brand) sharedBrand = true;
  if (item.course && meta.course && item.course === meta.course) sharedBrand = true;
  const conflict = similarity >= threshold || sharedBrand;
  if (conflict) conflicts.push({ id: item.id, similarity });
  console.log(`[series] vs ${item.id} (${item.label}): shingle${shingleSize}=${similarity.toFixed(4)} threshold=${threshold} => ${conflict ? "CONFLICT" : "OK"}`);
}
const sceneOk = meta.scene === "course-detail" && meta.level === "expert";
console.log(`scene=${meta.scene}, level=${meta.level}`);
console.log(`${conflicts.length} conflict`);
if (!sceneOk) { console.error("scene/level mismatch"); process.exit(1); }
if (conflicts.length > 0) { console.error("series conflicts: " + conflicts.map((item) => item.id).join(", ")); process.exit(1); }
console.log("series check OK: 15-char shingle dedup against known comparison projects");
