import { describe, expect, it } from "vitest";
import { activeChapterIndex, buildChapterMarkers } from "./course";
import {
  PREVIEW_LIMIT_SECONDS,
  PREVIEW_VIDEO_DURATION,
  clampPreviewTime,
  exceedsPreview,
  parsePreviewQuery,
  writePreviewQuery,
} from "./player";

describe("试看状态与 URL query", () => {
  it("query 还原：ended 停在 90 秒、error 保留、非法值回退未播放", () => {
    expect(PREVIEW_LIMIT_SECONDS).toBe(90);
    expect(PREVIEW_VIDEO_DURATION).toBe(180);
    expect(parsePreviewQuery(new URLSearchParams("preview=ended&t=30"))).toEqual({ state: "ended", time: 90 });
    expect(parsePreviewQuery(new URLSearchParams("preview=error")).state).toBe("error");
    expect(parsePreviewQuery(new URLSearchParams("preview=banana&t=-5"))).toEqual({ state: "idle", time: 0 });
    expect(parsePreviewQuery(new URLSearchParams("preview=playing&t=42"))).toEqual({ state: "idle", time: 42 });
  });

  it("时间钳制到 [0, 90]，写回 query 时 ended 固定 t=90", () => {
    expect(clampPreviewTime(120)).toBe(90);
    expect(clampPreviewTime(-4)).toBe(0);
    expect(clampPreviewTime(Number.NaN)).toBe(0);
    expect(exceedsPreview(90)).toBe(false);
    expect(exceedsPreview(90.1)).toBe(true);
    const ended = writePreviewQuery(new URLSearchParams("q=x"), "ended", 30);
    expect(ended.get("preview")).toBe("ended");
    expect(ended.get("t")).toBe("90");
    expect(ended.get("q")).toBe("x");
    const idle = writePreviewQuery(new URLSearchParams("preview=ended&t=90"), "idle", 0);
    expect(idle.get("preview")).toBe("idle");
    expect(idle.get("t")).toBeNull();
  });

  it("38 个章节标记按课程时间轴映射：0 秒为第 1 节、90 秒落在第 19 节、92 秒进入第 20 节", () => {
    const markers = buildChapterMarkers();
    expect(markers).toHaveLength(38);
    expect(markers[0]).toMatchObject({ lessonId: "L01", videoSeconds: 0, preview: true });
    expect(markers[37].videoSeconds).toBeLessThan(PREVIEW_VIDEO_DURATION);
    expect(markers.map((marker) => marker.lessonId)).toEqual(
      Array.from({ length: 38 }, (_, index) => "L" + String(index + 1).padStart(2, "0")),
    );
    expect(activeChapterIndex(0, markers)).toBe(0);
    expect(markers[activeChapterIndex(90, markers)].lessonId).toBe("L19");
    expect(markers[activeChapterIndex(92, markers)].lessonId).toBe("L20");
    expect(markers.filter((marker) => marker.preview).map((marker) => marker.lessonId)).toEqual(["L01", "L10", "L20"]);
  });
});
