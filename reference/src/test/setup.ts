import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// jsdom 不实现媒体播放；用可配置的 mock 让播放器状态机可测。
const mediaPrototype = window.HTMLMediaElement.prototype as unknown as {
  play: () => Promise<void>;
  pause: () => void;
  load: () => void;
};
mediaPrototype.play = vi.fn(() => Promise.resolve());
mediaPrototype.pause = vi.fn();
mediaPrototype.load = vi.fn();
