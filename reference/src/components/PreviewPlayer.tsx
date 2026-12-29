import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { activeChapterIndex, buildChapterMarkers, courseInfo, PREVIEW_VIDEO_DURATION } from "../lib/course";
import { formatClock } from "../lib/format";
import {
  PREVIEW_END_MESSAGE,
  PREVIEW_LIMIT_SECONDS,
  PREVIEW_STATE_LABELS,
  clampPreviewTime,
  parsePreviewQuery,
  writePreviewQuery,
  type PreviewState,
} from "../lib/player";

const CHAPTER_MARKERS = buildChapterMarkers();

export default function PreviewPlayer() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [initial] = useState(() => parsePreviewQuery(searchParams));
  const [state, setState] = useState<PreviewState>(initial.state);
  const [currentTime, setCurrentTime] = useState<number>(initial.time);
  const videoRef = useRef<HTMLVideoElement>(null);
  const stateRef = useRef<PreviewState>(initial.state);
  const timeRef = useRef<number>(initial.time);
  const endingRef = useRef(false);
  const playTokenRef = useRef(0);

  stateRef.current = state;
  timeRef.current = currentTime;

  const syncUrl = useCallback((nextState: PreviewState, nextTime?: number) => {
    setSearchParams((previous) => writePreviewQuery(previous, nextState, nextTime), { replace: true });
  }, [setSearchParams]);

  const applyState = useCallback((next: PreviewState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  const finishPreview = useCallback(() => {
    const video = videoRef.current;
    endingRef.current = true;
    playTokenRef.current += 1;
    if (video) {
      try { video.pause(); } catch { /* 忽略媒体异常 */ }
      try { video.currentTime = PREVIEW_LIMIT_SECONDS; } catch { /* 忽略媒体异常 */ }
    }
    timeRef.current = PREVIEW_LIMIT_SECONDS;
    setCurrentTime(PREVIEW_LIMIT_SECONDS);
    applyState("ended");
    syncUrl("ended", PREVIEW_LIMIT_SECONDS);
  }, [applyState, syncUrl]);

  const startPlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if ((video.currentTime || timeRef.current) >= PREVIEW_LIMIT_SECONDS) {
      finishPreview();
      return;
    }
    endingRef.current = false;
    const token = ++playTokenRef.current;
    applyState("loading");
    syncUrl("loading", timeRef.current);
    let promise: Promise<void> | undefined;
    try {
      promise = video.play();
    } catch {
      applyState("error");
      syncUrl("error");
      return;
    }
    if (promise && typeof promise.then === "function") {
      promise
        .then(() => {
          if (token !== playTokenRef.current) {
            try { video.pause(); } catch { /* 忽略媒体异常 */ }
            return;
          }
          if (video.currentTime >= PREVIEW_LIMIT_SECONDS) {
            finishPreview();
            return;
          }
          applyState("playing");
          syncUrl("playing", video.currentTime || timeRef.current);
        })
        .catch(() => {
          if (token !== playTokenRef.current) return;
          applyState("error");
          syncUrl("error");
        });
    } else {
      applyState("playing");
      syncUrl("playing", timeRef.current);
    }
  }, [applyState, finishPreview, syncUrl]);

  const togglePlayback = useCallback(() => {
    const current = stateRef.current;
    if (current === "ended") return;
    if (current === "playing" || current === "loading") {
      playTokenRef.current += 1;
      endingRef.current = false;
      applyState("idle");
      try { videoRef.current?.pause(); } catch { /* 忽略媒体异常 */ }
      syncUrl("idle", timeRef.current);
      return;
    }
    startPlayback();
  }, [applyState, startPlayback, syncUrl]);

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    const next = video.currentTime;
    if (next >= PREVIEW_LIMIT_SECONDS) {
      finishPreview();
      return;
    }
    timeRef.current = next;
    setCurrentTime(next);
  };

  const handleSeek = (raw: number) => {
    const video = videoRef.current;
    if (!Number.isFinite(raw)) return;
    if (raw >= PREVIEW_LIMIT_SECONDS) {
      if (video) {
        try { video.currentTime = PREVIEW_LIMIT_SECONDS; } catch { /* 忽略媒体异常 */ }
      }
      finishPreview();
      return;
    }
    const next = clampPreviewTime(raw);
    endingRef.current = false;
    if (video) {
      try { video.currentTime = next; } catch { /* 忽略媒体异常 */ }
    }
    timeRef.current = next;
    setCurrentTime(next);
    const current = stateRef.current;
    if (current === "playing" || current === "idle") syncUrl(current, next);
  };

  const handlePlaying = () => {
    if (endingRef.current) {
      try { videoRef.current?.pause(); } catch { /* 忽略媒体异常 */ }
      return;
    }
    applyState("playing");
    syncUrl("playing", timeRef.current);
  };

  const handleWaiting = () => {
    if (stateRef.current === "playing" || stateRef.current === "loading") {
      applyState("loading");
      syncUrl("loading", timeRef.current);
    }
  };

  const handlePause = () => {
    if (endingRef.current) return;
    const video = videoRef.current;
    if (!video || video.currentTime >= PREVIEW_LIMIT_SECONDS) return;
    const current = stateRef.current;
    if (current === "playing" || current === "loading") {
      playTokenRef.current += 1;
      applyState("idle");
      timeRef.current = video.currentTime;
      setCurrentTime(video.currentTime);
      syncUrl("idle", video.currentTime);
    }
  };

  const handleError = () => {
    endingRef.current = false;
    applyState("error");
    syncUrl("error");
  };

  const replay = () => {
    endingRef.current = false;
    const video = videoRef.current;
    if (video) {
      try { video.currentTime = 0; } catch { /* 忽略媒体异常 */ }
    }
    timeRef.current = 0;
    setCurrentTime(0);
    startPlayback();
  };

  const retry = () => {
    endingRef.current = false;
    try { videoRef.current?.load(); } catch { /* 忽略媒体异常 */ }
    startPlayback();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== " " && event.code !== "Space") return;
    const target = event.target as HTMLElement;
    if (target.closest("button, a, input, select, textarea")) return;
    event.preventDefault();
    togglePlayback();
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (initial.time > 0) {
      try { video.currentTime = initial.time; } catch { /* 忽略媒体异常 */ }
    }
    // 仅在挂载时恢复一次初始时间。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeIndex = activeChapterIndex(currentTime, CHAPTER_MARKERS);
  const activeChapter = CHAPTER_MARKERS[activeIndex];
  const remaining = Math.max(0, Math.ceil(PREVIEW_LIMIT_SECONDS - currentTime));
  const displayTime = Math.min(currentTime, PREVIEW_VIDEO_DURATION);

  return (
    <section
      className="player card"
      data-state={state}
      data-testid="preview-player"
      aria-label="试看播放器"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div className="player__stage">
        <video
          ref={videoRef}
          data-testid="preview-video"
          src={courseInfo.previewVideo.src}
          poster={courseInfo.previewVideo.poster}
          preload="metadata"
          playsInline
          onTimeUpdate={handleTimeUpdate}
          onWaiting={handleWaiting}
          onPlaying={handlePlaying}
          onPause={handlePause}
          onError={handleError}
          onEnded={finishPreview}
          aria-label="课程试看片段，试看 90 秒"
        />
        <span className="player__badge">试看止于 {formatClock(PREVIEW_LIMIT_SECONDS)}</span>
      </div>
      <div className="player__controls">
        <button
          type="button"
          className="btn btn--primary player__toggle"
          data-testid="play-toggle"
          onClick={togglePlayback}
          aria-pressed={state === "playing"}
          aria-label={state === "playing" ? "暂停试看" : "播放试看"}
          disabled={state === "ended"}
        >
          {state === "playing" ? "暂停" : state === "ended" ? "试看已结束" : "播放试看"}
        </button>
        <span className="player__time" data-testid="preview-time">{formatClock(displayTime)} / {formatClock(PREVIEW_VIDEO_DURATION)}</span>
        <span className="player__state" data-testid="preview-state-label">当前状态：{PREVIEW_STATE_LABELS[state]}</span>
      </div>
      <div className="player__progress">
        <input
          type="range"
          className="player__range"
          data-testid="preview-range"
          min={0}
          max={PREVIEW_VIDEO_DURATION}
          step={1}
          value={Math.round(displayTime)}
          disabled={state === "ended" || state === "error"}
          onChange={(event) => handleSeek(Number(event.target.value))}
          aria-label="试看进度"
          aria-valuetext={`${formatClock(displayTime)}，试看止于 ${formatClock(PREVIEW_LIMIT_SECONDS)}`}
        />
        <div className="player__ticks" aria-hidden="true" data-testid="chapter-ticks">
          {CHAPTER_MARKERS.map((marker) => (
            <span
              key={marker.lessonId}
              className="player__tick"
              data-testid="chapter-tick"
              style={{ left: `${(marker.videoSeconds / PREVIEW_VIDEO_DURATION) * 100}%` }}
              title={`${marker.lessonId} ${marker.title}`}
            />
          ))}
          <span className="player__limit" style={{ left: `${(PREVIEW_LIMIT_SECONDS / PREVIEW_VIDEO_DURATION) * 100}%` }} />
        </div>
      </div>
      <div className="player__status" role="status" aria-live="polite">
        {state === "idle" ? (
          <p>未播放 · 点击播放，试看 90 秒。当前章节：{activeChapter.lessonId} · {activeChapter.title}</p>
        ) : null}
        {state === "loading" ? <p>正在准备试看片段…</p> : null}
        {state === "playing" ? (
          <p>播放中 · 试看还剩 {remaining} 秒。当前章节：{activeChapter.lessonId} · {activeChapter.title}</p>
        ) : null}
        {state === "ended" ? (
          <div className="player__ended" data-testid="preview-ended">
            <p><strong>{PREVIEW_END_MESSAGE}</strong></p>
            <p>试看停在 {formatClock(PREVIEW_LIMIT_SECONDS)}，当前章节：{activeChapter.lessonId} · {activeChapter.title}。购买后可回看全部 38 节。</p>
            <div className="player__ended-actions">
              <Link to="/enterprise?step=1" className="btn btn--accent">立即报名</Link>
              <button type="button" className="btn btn--ghost" onClick={replay}>重看试看片段</button>
            </div>
          </div>
        ) : null}
        {state === "error" ? (
          <div className="player__error" data-testid="preview-error">
            <p>试看片段加载失败，请重试</p>
            <button type="button" className="btn btn--primary" onClick={retry}>重试</button>
          </div>
        ) : null}
      </div>
      <p className="player__meta">
        源视频 3 分钟 · 试看只开放前 90 秒 · 38 个章节标记 · 当前章节：{activeIndex + 1}/38（{activeChapter.lessonId}）
      </p>
    </section>
  );
}
