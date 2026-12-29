import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const AUTHOR = "Emberline（ClawHunt 9927 题目作者，AI 辅助创作）";
const DATE = "2026-12-28";
const SKIP_DIRS = new Set(["node_modules", "dist", ".git", "coverage"]);
const SKIP_FILES = new Set([
  "provenance/checksums.sha256", "inputs/checksums.sha256", "provenance/sources.csv",
  "provenance/PROVENANCE.md", "inputs/PROVENANCE.md",
]);

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walk(join(dir, entry.name), out);
    } else {
      const full = join(dir, entry.name);
      const rel = relative(ROOT, full).split(sep).join("/");
      if (!SKIP_FILES.has(rel)) out.push(rel);
    }
  }
  return out;
}

function sha256(rel) {
  return createHash("sha256").update(readFileSync(join(ROOT, rel))).digest("hex");
}

function licenseFor(rel) {
  if (rel === "LICENSE") return "MIT";
  if (rel === "LICENSE-CONTENT") return "CC-BY-4.0";
  if (rel === ".gitignore") return "MIT";
  const codeFiles = new Set([
    "reference/package.json", "reference/package-lock.json", "reference/tsconfig.json",
    "reference/vite.config.ts", "reference/index.html",
  ]);
  if (rel.startsWith("reference/src/") && !rel.startsWith("reference/src/data/")) return "MIT";
  if (rel.startsWith("reference/scripts/") || rel.startsWith("scripts/") || codeFiles.has(rel)) return "MIT";
  return "CC-BY-4.0";
}

function originFor(rel) {
  if (rel.startsWith("reference/src/data/")) return "由 scripts/generate-inputs.mjs 从 inputs/ 同名文件复制";
  if (rel === "inputs/course.json" || rel === "inputs/reviews.json" || rel === "inputs/faq.json" || rel === "inputs/plans.json" || rel === "inputs/design-tokens.json") return "由 scripts/generate-inputs.mjs 确定性生成";
  if (rel === "reference/public/media/preview-3min.mp4") return "由 scripts/generate-preview-video.mjs 用 ffmpeg 合成（粉噪音 + 自绘字幕帧）";
  if (rel === "reference/public/media/preview-meta.json") return "由 scripts/generate-preview-video.mjs 写入的元数据";
  if (rel === "inputs/svg/hero-wireframe.svg" || rel === "inputs/svg/preview-player-states.svg" || rel === "inputs/svg/responsive-grid.svg" || rel === "reference/public/media/preview-poster.svg") return "自绘 SVG（手写路径与文字）";
  if (rel.startsWith("docs/screenshots/")) return "由 reference/scripts/check-browser-audit.mjs 对参考成品截图";
  if (rel.startsWith("docs/checks/")) return "由校验脚本实际运行产生的日志";
  if (rel.startsWith("provenance/") || rel.startsWith("inputs/PROVENANCE")) return "由 scripts/build-provenance.mjs 生成";
  return "自编自写（本题委托创作）";
}

function csvField(value) {
  const text = String(value);
  return /[",\n\r]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
}

const files = walk(ROOT).sort();
const rows = files.map((rel) => ({
  path: rel,
  sha256: sha256(rel),
  author: AUTHOR,
  date: DATE,
  license: licenseFor(rel),
  origin: originFor(rel),
}));

const generatedRows = [
  { path: "provenance/PROVENANCE.md", sha256: "见 checksums.sha256", author: AUTHOR, date: DATE, license: "CC-BY-4.0", origin: "由 scripts/build-provenance.mjs 生成本文件" },
  { path: "inputs/PROVENANCE.md", sha256: "见 checksums.sha256", author: AUTHOR, date: DATE, license: "CC-BY-4.0", origin: "provenance/PROVENANCE.md 的同内容副本" },
  { path: "provenance/sources.csv", sha256: "见 checksums.sha256", author: AUTHOR, date: DATE, license: "CC-BY-4.0", origin: "由 scripts/build-provenance.mjs 生成的机器可读清单" },
];
const tableRows = [...rows, ...generatedRows];

const md = [
  "# provenance · 来源、作者、日期、许可证与 sha256",
  "",
  "本仓库所有文件均由本题作者为 ClawHunt 9927（Emberline）自编、自绘或用本仓库脚本生成；没有复制任何第三方版权内容，没有真实生产数据、个人隐私、有效凭证或无权交付的内容。品牌、课程、讲师、学员、案例、证书与全部业务数字均为虚构。",
  "",
  `- 作者：${AUTHOR}`,
  `- 日期：${DATE}`,
  "- 运行环境：Node.js 20+（实测 Node v22.22.2）；运行时不发起外网请求，也不含任何平台密钥。",
  "",
  "## 授权",
  "",
  "- 代码、脚本与构建配置：MIT 许可证，全文见 `LICENSE`。",
  "- 文字、JSON 数据、SVG、视频、截图与文档：CC BY 4.0，要点见 `LICENSE-CONTENT`。",
  "- 两种授权均允许商用、复制、分发、**AI 模型训练与评测**，并允许**改写加工**；CC BY 4.0 需保留署名与许可声明。",
  "",
  "## 逐文件清单",
  "",
  "| 路径 | 作者 | 日期 | 许可证 | 来源 / 生成方式 | sha256 |",
  "| --- | --- | --- | --- | --- | --- |",
  ...tableRows.map((row) => `| ${row.path} | ${row.author} | ${row.date} | ${row.license} | ${row.origin} | ${row.sha256} |`),
  "",
  "## 校验",
  "",
  "- `sha256sum -c inputs/checksums.sha256`（Git Bash，仓库根执行）或 `sha256sum -c provenance/checksums.sha256`：全部 OK。",
  "- `node scripts/check-provenance.mjs`：逐行重算 sha256 并核对 sources.csv 覆盖与授权声明，输出 `N files OK` 与 `provenance OK`。",
  "- 重新生成清单：`node scripts/build-provenance.mjs`（会连带更新 `inputs/PROVENANCE.md` 与 `inputs/checksums.sha256`）。",
  "",
  "## 第三方依赖",
  "",
  "`reference/package-lock.json` 记录的 npm 依赖（React、React Router、Vite、Vitest、Testing Library、jsdom、Puppeteer Core、TypeScript 等）各自保留其上游许可证，由 npm 在安装时随包提供；本仓库不复制其源码，包锁文件本身按 MIT 列示。试看 MP4 由本仓库脚本用 ffmpeg 合成，不包含外部媒体素材。",
  "",
  "## 生成链",
  "",
  "`scripts/generate-inputs.mjs` 生成 `inputs/*.json` 并复制到 `reference/src/data/`；`scripts/generate-preview-video.mjs` 生成试看 MP4 与元数据；`reference/scripts/check-browser-audit.mjs` 生成截图与浏览器日志；其余日志由 `npm run verify` 与根级检查脚本产生。",
  "",
];
mkdirSync(join(ROOT, "provenance"), { recursive: true });
writeFileSync(join(ROOT, "provenance", "PROVENANCE.md"), md.join("\n"), "utf8");
mkdirSync(join(ROOT, "inputs"), { recursive: true });
writeFileSync(join(ROOT, "inputs", "PROVENANCE.md"), md.join("\n"), "utf8");

const csvRows = [
  ...rows.map((row) => [row.path, row.sha256, row.author, row.date, row.license, row.origin]),
  ["provenance/PROVENANCE.md", sha256("provenance/PROVENANCE.md"), AUTHOR, DATE, "CC-BY-4.0", "由 scripts/build-provenance.mjs 生成本文件"],
  ["inputs/PROVENANCE.md", sha256("inputs/PROVENANCE.md"), AUTHOR, DATE, "CC-BY-4.0", "provenance/PROVENANCE.md 的同内容副本"],
];
const csv = ["path,sha256,author,date,license,origin", ...csvRows.map((row) => row.map(csvField).join(","))].join("\n") + "\n";
writeFileSync(join(ROOT, "provenance", "sources.csv"), csv, "utf8");

const checksumRows = [
  ...rows.map((row) => ({ path: row.path, sha256: row.sha256 })),
  { path: "provenance/PROVENANCE.md", sha256: sha256("provenance/PROVENANCE.md") },
  { path: "inputs/PROVENANCE.md", sha256: sha256("inputs/PROVENANCE.md") },
  { path: "provenance/sources.csv", sha256: sha256("provenance/sources.csv") },
].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
const checksums = checksumRows.map((row) => `${row.sha256}  ${row.path}`).join("\n") + "\n";
writeFileSync(join(ROOT, "provenance", "checksums.sha256"), checksums, "utf8");
writeFileSync(join(ROOT, "inputs", "checksums.sha256"), checksums, "utf8");
console.log(`provenance written: ${checksumRows.length} files, ${rows.filter((row) => row.license === "MIT").length} MIT / ${rows.filter((row) => row.license === "CC-BY-4.0").length} CC-BY-4.0`);
console.log("wrote provenance/PROVENANCE.md, provenance/sources.csv, provenance/checksums.sha256 and inputs copies");
