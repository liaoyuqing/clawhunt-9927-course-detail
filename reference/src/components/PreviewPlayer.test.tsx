import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import { describe, expect, it } from "vitest";
import PreviewPlayer from "./PreviewPlayer";

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="search">{location.search}</output>;
}

function renderPlayer(initialEntry = "/") {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <PreviewPlayer />
      <LocationProbe />
    </MemoryRouter>,
  );
}

describe("PreviewPlayer 试看播放器", () => {
  it("?preview=ended 直达显示试看结束文案、38 个章节标记与禁用的播放按钮", () => {
    renderPlayer("/?preview=ended");
    expect(screen.getByTestId("preview-player")).toHaveAttribute("data-state", "ended");
    expect(screen.getByTestId("preview-ended")).toHaveTextContent("试看结束，购买后解锁全部 38 节");
    expect(screen.getAllByTestId("chapter-tick")).toHaveLength(38);
    expect(screen.getByTestId("play-toggle")).toBeDisabled();
    expect(screen.getByTestId("preview-time")).toHaveTextContent("01:30 / 03:00");
  });

  it("空格键与播放按钮切换播放/暂停，aria-pressed 与 URL 同步", async () => {
    const user = userEvent.setup();
    renderPlayer("/");
    const toggle = screen.getByTestId("play-toggle");
    const player = screen.getByTestId("preview-player");
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    fireEvent.keyDown(player, { key: " ", code: "Space" });
    await waitFor(() => expect(toggle).toHaveAttribute("aria-pressed", "true"));
    expect(player).toHaveAttribute("data-state", "playing");
    await waitFor(() => expect(screen.getByTestId("search")).toHaveTextContent("preview=playing"));
    await user.click(toggle);
    await waitFor(() => expect(toggle).toHaveAttribute("aria-pressed", "false"));
    expect(player).toHaveAttribute("data-state", "idle");
    await waitFor(() => expect(screen.getByTestId("search")).toHaveTextContent("preview=idle"));
  });

  it("拖动/快进超过 90 秒会被钳制到 01:30 并进入结束态，URL 写入 preview=ended 与 t=90", () => {
    renderPlayer("/");
    const range = screen.getByTestId("preview-range");
    fireEvent.change(range, { target: { value: "120" } });
    expect(screen.getByTestId("preview-player")).toHaveAttribute("data-state", "ended");
    expect(screen.getByTestId("preview-ended")).toHaveTextContent("试看结束，购买后解锁全部 38 节");
    const video = screen.getByTestId("preview-video") as HTMLVideoElement;
    expect(video.currentTime).toBe(90);
    expect(screen.getByTestId("search")).toHaveTextContent("preview=ended");
    expect(screen.getByTestId("search")).toHaveTextContent("t=90");
  });
});
