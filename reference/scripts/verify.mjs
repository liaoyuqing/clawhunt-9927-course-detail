import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const APP = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const node = process.execPath;
const STEPS = [
  { name: "typecheck (tsc --noEmit)", args: [join(APP, "node_modules/typescript/bin/tsc"), "--noEmit"] },
  { name: "build (vite build)", args: [join(APP, "node_modules/vite/bin/vite.js"), "build"] },
  { name: "vitest (22 tests)", args: [join(APP, "node_modules/vitest/vitest.mjs"), "run"] },
  { name: "budget (first-screen JS gzip <= 180 KiB)", args: [join(APP, "scripts/check-budget.mjs")] },
  { name: "media (180s preview video spec)", args: [join(APP, "scripts/check-media.mjs")] },
  { name: "preview smoke (4 routes + asset + video)", args: [join(APP, "scripts/smoke-preview.mjs")] },
];

for (let index = 0; index < STEPS.length; index += 1) {
  const step = STEPS[index];
  console.log(`\n==> [verify ${index + 1}/${STEPS.length}] ${step.name}`);
  const result = spawnSync(node, step.args, { cwd: APP, stdio: "inherit", env: process.env });
  const code = result.status ?? 1;
  console.log(`<== [verify ${index + 1}/${STEPS.length}] ${step.name} EXIT=${code}`);
  if (code !== 0) {
    console.error(`verify FAILED at ${step.name}`);
    process.exit(code);
  }
}
console.log("\nverify OK: tsc + build + 22 tests + budget + media + preview smoke (4 routes)");
