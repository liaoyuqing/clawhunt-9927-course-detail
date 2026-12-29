import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { preview } from "vite";

const APP = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const server = await preview({
  root: APP,
  preview: { port: 4173, strictPort: false, open: false },
  logLevel: "silent",
});
const base = server.resolvedUrls?.local?.[0];
if (!base) throw new Error("preview server 未报告本地地址");

let failed = false;
try {
  const routes = ["/", "/outline", "/reviews", "/enterprise"];
  for (const route of routes) {
    const response = await fetch(new URL(route, base));
    const text = await response.text();
    const ok = response.status === 200 && text.includes('<div id="root">');
    console.log(`smoke route ${route} status=${response.status} ${ok ? "OK" : "BAD"}`);
    if (!ok) failed = true;
  }
  const html = await (await fetch(base)).text();
  const assetRef = /src="(\/assets\/[^"]+\.js)"/.exec(html)?.[1];
  if (!assetRef) {
    console.log("smoke asset missing");
    failed = true;
  } else {
    const assetResponse = await fetch(new URL(assetRef, base));
    const contentType = assetResponse.headers.get("content-type") ?? "";
    const ok = assetResponse.status === 200 && contentType.includes("javascript");
    console.log(`smoke asset ${assetRef} status=${assetResponse.status} type=${contentType} ${ok ? "OK" : "BAD"}`);
    if (!ok) failed = true;
  }
  const videoResponse = await fetch(new URL("/media/preview-3min.mp4", base), { headers: { Range: "bytes=0-1023" } });
  const videoType = videoResponse.headers.get("content-type") ?? "";
  const videoOk = (videoResponse.status === 200 || videoResponse.status === 206) && videoType.includes("video/mp4");
  console.log(`smoke video status=${videoResponse.status} type=${videoType} ${videoOk ? "OK" : "BAD"}`);
  if (!videoOk) failed = true;
  console.log(failed ? "preview FAILED" : "preview 200 routes=4");
} finally {
  await new Promise((resolveClose) => server.httpServer.close(() => resolveClose()));
}
process.exit(failed ? 1 : 0);
