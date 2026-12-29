import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = join(ROOT, "reference", "public", "media");
const OUT_FILE = join(OUT_DIR, "preview-3min.mp4");
const META_FILE = join(OUT_DIR, "preview-meta.json");
const DURATION_SECONDS = 180;
const SEGMENT_SECONDS = 12;

const CAPTIONS = [
  "岭风学堂 · 高级实操课",
  "课程说明：38 节 · 6 个模块 · 9 小时 40 分",
  "模块一：叶片结构与损伤成因",
  "模块二：巡检与影像采集",
  "模块三：缺陷分级与判据",
  "模块四：修补工艺与材料",
  "模块五：海上窗口期与作业许可",
  "试看到此结束 · 购买后解锁全部 38 节",
  "试看结束后的源视频画面（仅用于验证 90 秒边界）",
  "模块六：交付、验收与职业路径",
  "你的现场经验，值得被系统化",
  "铺层判读 · 缺陷分级 · 修补决策",
  "2027-01-12 开课 · 线上直播 + 永久回看",
  "早鸟截至 2027-01-05 23:59:59",
  "岭风学堂（虚构）· 自制试看片段结束",
];

function findFfmpeg() {
  const candidates = [process.env.FFMPEG_PATH, "ffmpeg"].filter(Boolean);
  for (const candidate of candidates) {
    const probe = spawnSync(candidate, ["-version"], { encoding: "utf8" });
    if (probe.status === 0) return candidate;
  }
  throw new Error("未找到 ffmpeg：请把 FFMPEG_PATH 指向可执行文件，或把 ffmpeg 加入 PATH");
}

function findFont() {
  const winDir = process.env.WINDIR || process.env.SystemRoot || "";
  const candidates = [
    process.env.PREVIEW_FONT,
    winDir ? join(winDir, "Fonts", "msyh.ttc") : "",
    winDir ? join(winDir, "Fonts", "simhei.ttf") : "",
    "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
    "/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc",
  ].filter(Boolean);
  const found = candidates.find((candidate) => existsSync(candidate));
  if (!found) throw new Error("未找到中文字体：请把 PREVIEW_FONT 指向可显示中文的字体文件");
  return found;
}

const ffmpeg = findFfmpeg();
const fontPath = findFont();
const escapeFont = fontPath.replace(/\\/g, "/").replace(/:/g, "\\:");
if (CAPTIONS.length * SEGMENT_SECONDS !== DURATION_SECONDS) throw new Error("字幕段数与时长不一致");

const filters = [
  "drawbox=x=0:y=0:w=640:h=56:color=0x0B5D4B:t=fill",
  "drawtext=fontfile='" + escapeFont + "':text='岭风学堂 · 试看片段':fontcolor=white:fontsize=22:x=24:y=14",
  "drawtext=fontfile='" + escapeFont + "':text='源视频 3 分钟 · 试看只开放前 90 秒':fontcolor=0xE4F1EC:fontsize=14:x=24:y=66",
  "drawbox=x=0:y=326:w=640:h=34:color=0x0B5D4B:t=fill",
  "drawbox=x=24:y=316:w=592:h=4:color=0x4A5A54:t=fill",
  "drawbox=x=24:y=316:w=296:h=4:color=0xB45309:t=fill",
];

CAPTIONS.forEach((caption, index) => {
  const start = index * SEGMENT_SECONDS;
  const end = start + SEGMENT_SECONDS - 0.01;
  const safeCaption = caption.replace(/:/g, "\\:");
  filters.push(
    "drawtext=fontfile='" + escapeFont + "':text='" + safeCaption + "':fontcolor=white:fontsize=32:x=(w-text_w)/2:y=(h-text_h)/2-8:enable='between(t," + start + "," + end + ")'",
  );
  filters.push(
    "drawtext=fontfile='" + escapeFont + "':text='第 " + (index + 1) + " 段 / 15 · 每段 12 秒':fontcolor=0xE4F1EC:fontsize=14:x=(w-text_w)/2:y=334:enable='between(t," + start + "," + end + ")'",
  );
});

mkdirSync(OUT_DIR, { recursive: true });
const args = [
  "-y", "-hide_banner", "-loglevel", "error",
  "-f", "lavfi", "-i", "color=c=0x14201C:s=640x360:r=12:d=" + DURATION_SECONDS,
  "-f", "lavfi", "-i", "anoisesrc=color=white:amplitude=0.10:sample_rate=44100:duration=" + DURATION_SECONDS,
  "-vf", filters.join(","),
  "-c:v", "libx264", "-preset", "veryfast", "-crf", "34", "-pix_fmt", "yuv420p",
  "-c:a", "aac", "-b:a", "48k", "-ac", "1",
  "-shortest", "-movflags", "+faststart", OUT_FILE,
];
const result = spawnSync(ffmpeg, args, { encoding: "utf8" });
if (result.status !== 0) {
  console.error(result.stderr || result.stdout || "ffmpeg 执行失败");
  process.exit(1);
}

const bytes = readFileSync(OUT_FILE);
const stat = statSync(OUT_FILE);
const sha256 = createHash("sha256").update(bytes).digest("hex");
const meta = {
  schema: "lingfeng.preview-media.v1",
  file: "reference/public/media/preview-3min.mp4",
  generatedBy: "scripts/generate-preview-video.mjs",
  generatedAt: "2026-12-28",
  durationSeconds: DURATION_SECONDS,
  width: 640,
  height: 360,
  fps: 12,
  videoCodec: "h264",
  audioCodec: "aac",
  audio: "自制白噪音（anoisesrc white，幅度 0.10）",
  captions: CAPTIONS,
  license: "CC-BY-4.0",
  sizeBytes: stat.size,
  sha256,
};
writeFileSync(META_FILE, JSON.stringify(meta, null, 2) + "\n", "utf8");
console.log("video generated: " + OUT_FILE);
console.log("duration=180s size=" + stat.size + " bytes (" + (stat.size / 1024).toFixed(1) + " KiB) sha256=" + sha256.slice(0, 12) + "…");
console.log("meta written: " + META_FILE);
