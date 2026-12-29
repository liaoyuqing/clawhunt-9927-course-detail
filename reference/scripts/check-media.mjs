import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const APP = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const MEDIA_DIR = join(APP, "public", "media");
const MP4 = join(MEDIA_DIR, "preview-3min.mp4");
const META = JSON.parse(readFileSync(join(MEDIA_DIR, "preview-meta.json"), "utf8"));
const LIMIT_BYTES = 2 * 1024 * 1024;

if (!existsSync(MP4)) {
  console.error("media FAILED: 缺少 preview-3min.mp4");
  process.exit(1);
}
const size = statSync(MP4).size;
if (META.durationSeconds !== 180 || size > LIMIT_BYTES) {
  console.error(`media FAILED: duration=${META.durationSeconds} size=${size}`);
  process.exit(1);
}

function findFfprobe() {
  for (const candidate of [process.env.FFPROBE_PATH, "ffprobe"].filter(Boolean)) {
    const probe = spawnSync(candidate, ["-version"], { encoding: "utf8" });
    if (probe.status === 0) return candidate;
  }
  return null;
}

const ffprobe = findFfprobe();
if (ffprobe) {
  const result = spawnSync(ffprobe, [
    "-v", "error",
    "-show_entries", "format=duration,size:stream=codec_name,codec_type",
    "-of", "json",
    MP4,
  ], { encoding: "utf8" });
  if (result.status !== 0) {
    console.error(result.stderr || "ffprobe 执行失败");
    process.exit(1);
  }
  const info = JSON.parse(result.stdout);
  const duration = Number(info.format?.duration);
  const codecs = (info.streams ?? []).map((stream) => `${stream.codec_type}:${stream.codec_name}`);
  const hasH264 = codecs.includes("video:h264");
  const hasAac = codecs.includes("audio:aac");
  console.log(`media probe: duration=${duration.toFixed(3)}s codecs=${codecs.join(",")}`);
  if (!(duration >= 179.8 && duration <= 180.2) || !hasH264 || !hasAac) {
    console.error("media FAILED: 视频规格超出 180 秒 ±0.2s 或编码不是 H.264 + AAC");
    process.exit(1);
  }
} else {
  console.log("media probe: ffprobe 不可用，使用已提交的 preview-meta.json 校验时长与大小");
}

console.log(`media OK duration=${META.durationSeconds}s size=${size}B (${(size / 1024).toFixed(1)} KiB, limit 2048 KiB)`);
