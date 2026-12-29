import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const APP = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(APP, "dist");
const BUDGET_BYTES = 180 * 1024;

const html = readFileSync(join(DIST, "index.html"), "utf8");
const jsRefs = Array.from(new Set([
  ...[...html.matchAll(/<script[^>]+src="(\/assets\/[^"]+\.js)"/g)].map((match) => match[1]),
  ...[...html.matchAll(/<link[^>]+href="(\/assets\/[^"]+\.js)"/g)].map((match) => match[1]),
]));
const cssRefs = Array.from(new Set([...html.matchAll(/<link[^>]+href="(\/assets\/[^"]+\.css)"/g)].map((match) => match[1])));

if (jsRefs.length === 0) {
  console.error("budget FAILED: dist/index.html 未引用任何 JS chunk");
  process.exit(1);
}

let jsTotal = 0;
for (const ref of jsRefs) {
  const buffer = readFileSync(join(DIST, ref.slice(1)));
  const gzipBytes = gzipSync(buffer, { level: 9 }).length;
  jsTotal += gzipBytes;
  console.log(`js ${ref} raw=${(buffer.length / 1024).toFixed(1)}KiB gzip=${(gzipBytes / 1024).toFixed(1)}KiB`);
}

let cssTotal = 0;
for (const ref of cssRefs) {
  const buffer = readFileSync(join(DIST, ref.slice(1)));
  const gzipBytes = gzipSync(buffer, { level: 9 }).length;
  cssTotal += gzipBytes;
  console.log(`css ${ref} raw=${(buffer.length / 1024).toFixed(1)}KiB gzip=${(gzipBytes / 1024).toFixed(1)}KiB`);
}

console.log(`first-screen JS chunks=${jsRefs.length} gzip=${(jsTotal / 1024).toFixed(1)}KiB css gzip=${(cssTotal / 1024).toFixed(1)}KiB`);
console.log(`first-screen JS gzip: ${(jsTotal / 1024).toFixed(1)} KiB (budget ${BUDGET_BYTES / 1024} KiB)`);
if (jsTotal > BUDGET_BYTES) {
  console.error("budget FAILED: 首屏 JS gzip 超出 180 KiB");
  process.exit(1);
}
const externalUrls = [...html.matchAll(/https?:\/\/[^"'\s>]+/g)]
  .map((match) => match[0])
  .filter((url) => !url.startsWith("http://www.w3.org/"));
if (externalUrls.length > 0) {
  console.error("budget FAILED: index.html 含外部资源地址 " + externalUrls.join(", "));
  process.exit(1);
}
console.log("budget OK");
