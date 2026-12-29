import { courseInfo } from "./course";

export type PreviewState = "idle" | "loading" | "playing" | "ended" | "error";
export const PREVIEW_STATES: PreviewState[] = ["idle", "loading", "playing", "ended", "error"];
export const PREVIEW_LIMIT_SECONDS = courseInfo.previewSeconds;
export const PREVIEW_VIDEO_DURATION = courseInfo.previewVideo.durationSeconds;
export const PREVIEW_END_MESSAGE = "试看结束，购买后解锁全部 38 节";

export const PREVIEW_STATE_LABELS: Record<PreviewState, string> = {
  idle: "未播放",
  loading: "加载中",
  playing: "播放中",
  ended: "试看结束",
  error: "报错",
};

export function isPreviewState(value: string | null): value is PreviewState {
  return value !== null && (PREVIEW_STATES as string[]).includes(value);
}

/** 把任意秒数钳制到 [0, 试看上限]。 */
export function clampPreviewTime(seconds: number, limit = PREVIEW_LIMIT_SECONDS): number {
  if (!Number.isFinite(seconds) || seconds < 0) return 0;
  return Math.min(seconds, limit);
}

export function exceedsPreview(seconds: number, limit = PREVIEW_LIMIT_SECONDS): boolean {
  return Number.isFinite(seconds) && seconds > limit;
}

export interface PreviewUrlState {
  state: PreviewState;
  time: number;
}

/**
 * 从 URL query 还原试看状态。
 * - `preview=ended` 直接以结束态显示并停在 90 秒；`preview=error` 显示报错态；
 * - `playing` / `loading` 在刷新后无法自动恢复播放，回落为未播放（保留 t）；
 * - 其他非法值回落为未播放、时间 0。
 */
export function parsePreviewQuery(params: URLSearchParams, limit = PREVIEW_LIMIT_SECONDS): PreviewUrlState {
  const rawState = params.get("preview");
  let state: PreviewState = isPreviewState(rawState) ? rawState : "idle";
  if (state === "loading" || state === "playing") state = "idle";
  const rawTime = Number(params.get("t"));
  let time = params.get("t") !== null && Number.isFinite(rawTime) ? clampPreviewTime(rawTime, limit) : 0;
  if (state === "ended") time = limit;
  return { state, time };
}

export function writePreviewQuery(params: URLSearchParams, state: PreviewState, time?: number, limit = PREVIEW_LIMIT_SECONDS): URLSearchParams {
  const next = new URLSearchParams(params);
  next.set("preview", state);
  if (state === "ended") {
    next.set("t", String(limit));
  } else if (typeof time === "number" && time > 0) {
    next.set("t", String(Math.floor(clampPreviewTime(time, limit))));
  } else {
    next.delete("t");
  }
  return next;
}
