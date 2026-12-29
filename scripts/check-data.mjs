import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (path) => JSON.parse(readFileSync(join(ROOT, path), "utf8"));
const problems = [];
const check = (condition, message) => { if (!condition) problems.push(message); };

const course = readJson("inputs/course.json");
const lessons = course.modules.flatMap((module) => module.lessons);
check(course.modules.length === 6, "course must have 6 modules");
check(lessons.length === 38, "course must have 38 lessons");
check(course.course.totalLessons === 38, "course.totalLessons must be 38");
check(course.course.moduleCount === 6, "course.moduleCount must be 6");
let cursor = 0;
lessons.forEach((lesson, index) => {
  const expectedId = "L" + String(index + 1).padStart(2, "0");
  check(lesson.id === expectedId, `lesson ${index} id ${lesson.id} != ${expectedId}`);
  check(lesson.chapterStartSeconds === cursor, `lesson ${lesson.id} chapterStartSeconds mismatch`);
  check(Number.isInteger(lesson.durationSeconds) && lesson.durationSeconds > 0, `lesson ${lesson.id} duration invalid`);
  cursor += lesson.durationSeconds;
});
const total = lessons.reduce((sum, lesson) => sum + lesson.durationSeconds, 0);
check(total === 34800, "total duration must be 34800 seconds");
check(course.course.totalDurationSeconds === total, "course.totalDurationSeconds mismatch");
check(course.course.previewSeconds === 90, "previewSeconds must be 90");
check(course.course.previewVideo.durationSeconds === 180, "preview video duration must be 180");
check(course.course.startDate === "2027-01-12", "startDate must be 2027-01-12");
check(lessons.filter((lesson) => lesson.preview).map((lesson) => lesson.id).join(",") === "L01,L10,L20", "preview lessons must be L01,L10,L20");

const reviews = readJson("inputs/reviews.json");
check(reviews.reviews.length === 217, "reviews must be 217");
check(new Set(reviews.reviews.map((review) => review.id)).size === 217, "review ids must be unique");
check(reviews.reviews.every((review) => Number.isInteger(review.stars) && review.stars >= 1 && review.stars <= 5), "review stars must be 1..5");
check(reviews.reviews.every((review) => typeof review.hasVideo === "boolean" && /^\d{4}-\d{2}-\d{2}$/.test(review.date)), "review fields invalid");
const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
let starSum = 0; let withVideo = 0;
for (const review of reviews.reviews) { distribution[review.stars] += 1; starSum += review.stars; if (review.hasVideo) withVideo += 1; }
check(JSON.stringify(distribution) === JSON.stringify(reviews.summary.distribution), "review distribution mismatch");
check(Number((starSum / reviews.reviews.length).toFixed(2)) === reviews.summary.average, "review average mismatch");
check(withVideo === reviews.summary.withVideo, "review withVideo mismatch");

const faqs = readJson("inputs/faq.json");
check(faqs.faqs.length === 14, "faqs must be 14");
check(faqs.faqs.every((item, index) => item.id === "F" + String(index + 1).padStart(2, "0") && item.question && item.answer), "faq fields invalid");

const plans = readJson("inputs/plans.json");
check(plans.individual.regularPriceCents === 168000, "individual regular price must be 168000 cents");
check(plans.individual.earlyBirdPriceCents === 148000, "individual early bird price must be 148000 cents");
check(plans.individual.earlyBirdDeadline === "2027-01-05T23:59:59+08:00", "early bird deadline mismatch");
check(JSON.stringify(plans.enterprise.tiers.map((tier) => tier.people)) === JSON.stringify([5, 10, 20, 50]), "enterprise tier people mismatch");
check(JSON.stringify(plans.enterprise.tiers.map((tier) => tier.pricePerPersonCents)) === JSON.stringify([128000, 118000, 108000, 98000]), "enterprise tier prices mismatch");
const tierTotals = { 5: 640000, 10: 1180000, 20: 2160000, 50: 4900000 };
check(plans.enterprise.tiers.every((tier) => tier.pricePerPersonCents * tier.people === tierTotals[tier.people]), "enterprise tier totals mismatch");
check(plans.pricingTable.length === 5, "pricingTable must have 5 rows (individual + 4 enterprise tiers)");
check(plans.refund.coolingOffDays === 7, "refund cooling-off days must be 7");
check(JSON.stringify(plans.invoice.requiredFields) === JSON.stringify(["title", "taxId", "email"]), "invoice fields must be title/taxId/email");

const tokens = readJson("inputs/design-tokens.json");
check(tokens.colors.primary === "#0B5D4B" && tokens.colors.accent === "#B45309" && tokens.colors.focus === "#1D4ED8", "design token colors mismatch");
check(tokens.typography.sizes.body === "16px" && tokens.typography.sizes.h1 === "40px", "design token type sizes mismatch");
check(tokens.spacing.base === 8 && tokens.spacing.scale.every((value) => value % 8 === 0), "spacing scale must be multiples of 8");
check(tokens.focusRing.width === "3px" && tokens.focusRing.offset === "2px", "focus ring mismatch");

for (const name of ["hero-wireframe.svg", "preview-player-states.svg", "responsive-grid.svg"]) {
  const path = "inputs/svg/" + name;
  check(existsSync(join(ROOT, path)), path + " missing");
  if (existsSync(join(ROOT, path))) {
    const svg = readFileSync(join(ROOT, path), "utf8");
    check(svg.includes("<svg") && svg.includes("<title") && svg.includes("</svg>"), path + " is not a complete SVG");
  }
}

for (const name of ["course.json", "reviews.json", "faq.json", "plans.json", "design-tokens.json"]) {
  const source = readFileSync(join(ROOT, "inputs", name), "utf8");
  const copy = readFileSync(join(ROOT, "reference", "src", "data", name), "utf8");
  check(source === copy, `reference/src/data/${name} differs from inputs/${name}`);
}

if (problems.length > 0) {
  console.error("inputs check FAILED: " + problems.join(" | "));
  process.exit(1);
}
console.log(`inputs OK: ${lessons.length} lessons, ${course.modules.length} modules, ${total}s, ${reviews.reviews.length} reviews (avg ${reviews.summary.average}), ${faqs.faqs.length} faqs, ${plans.enterprise.tiers.length} enterprise tiers, 5 pricing rows, 3 SVGs`);
console.log(`pricing OK: individual ${plans.individual.earlyBirdPriceCents}/${plans.individual.regularPriceCents} cents; enterprise ${plans.enterprise.tiers.map((tier) => `${tier.people}=${tier.pricePerPersonCents}`).join(", ")}`);
