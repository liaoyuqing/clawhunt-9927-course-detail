import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import App from "./App";

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="search">{location.search}</output>;
}

function renderApp(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <App />
      <LocationProbe />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
});

describe("路由、大纲与概览页", () => {
  it("四个路由可直达且导航 aria-current 正确，大纲页呈现 6 模块 38 节 9 小时 40 分", async () => {
    const user = userEvent.setup();
    const routes = [
      ["/", "page-overview", "课程概览"],
      ["/outline", "page-outline", "课程大纲"],
      ["/reviews", "page-reviews", "学员评价"],
      ["/enterprise", "page-enterprise", "企业团购"],
    ] as const;
    for (const [path, testId, label] of routes) {
      const view = renderApp(path);
      expect(screen.getByTestId(testId)).toBeInTheDocument();
      const mainNav = screen.getByRole("navigation", { name: "主导航" });
      expect(within(mainNav).getByRole("link", { name: label })).toHaveAttribute("aria-current", "page");
      view.unmount();
    }

    renderApp("/outline");
    expect(screen.getByTestId("outline-summary")).toHaveTextContent("共 38 节 · 6 个模块 · 9 小时 40 分（34800 秒）");
    expect(document.querySelectorAll('[data-testid^="lesson-L"]')).toHaveLength(38);
    expect(document.querySelectorAll(".tag--preview")).toHaveLength(3);
    expect(screen.getByTestId("lesson-L01")).toBeVisible();
    const secondToggle = screen.getByRole("button", { name: /M2 · 巡检与影像采集/ });
    expect(secondToggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByTestId("lesson-L07")).not.toBeVisible();
    await user.click(secondToggle);
    expect(secondToggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByTestId("lesson-L07")).toBeVisible();
  });
});

describe("评价页", () => {
  it("非法参数回退默认，组合筛选写入 URL 并可恢复，空结果清除后回到 217 条", async () => {
    const user = userEvent.setup();
    const view = renderApp("/reviews?stars=9&video=maybe&sort=hot");
    expect(screen.getByTestId("review-count")).toHaveTextContent("共 217 条");
    expect(screen.getByTestId("reviews-summary")).toHaveTextContent("4.38");
    await user.selectOptions(screen.getByLabelText("星级"), "5");
    expect(screen.getByTestId("review-count")).toHaveTextContent("共 132 条");
    await user.type(screen.getByLabelText("关键词"), "答疑");
    expect(screen.getByTestId("review-count")).toHaveTextContent("共 56 条");
    expect(screen.getByTestId("search")).toHaveTextContent("stars=5");
    expect(screen.getByTestId("search")).toHaveTextContent("q=");
    await user.clear(screen.getByLabelText("关键词"));
    await user.selectOptions(screen.getByLabelText("星级"), "4");
    await user.click(screen.getByRole("checkbox", { name: "只看含视频" }));
    expect(screen.getByTestId("review-count")).toHaveTextContent("共 9 条");
    expect(screen.getByTestId("search")).toHaveTextContent("stars=4");
    expect(screen.getByTestId("search")).toHaveTextContent("video=1");
    view.unmount();

    renderApp("/reviews?stars=4&video=1&sort=highest");
    expect(screen.getByTestId("review-count")).toHaveTextContent("共 9 条");
    expect(screen.getByRole("checkbox", { name: "只看含视频" })).toBeChecked();
    expect(screen.getByLabelText("排序")).toHaveValue("highest");
    await user.type(screen.getByLabelText("关键词"), "不存在关键词xyz");
    expect(screen.getByTestId("review-count")).toHaveTextContent("共 0 条");
    expect(screen.getByTestId("review-empty")).toBeInTheDocument();
    await user.click(within(screen.getByTestId("review-empty")).getByRole("button", { name: "清除筛选" }));
    await waitFor(() => expect(screen.getByTestId("review-count")).toHaveTextContent("共 217 条"));
    expect(screen.getByTestId("search").textContent).toBe("");
  });
});

describe("FAQ 与咨询表单", () => {
  it("常见问题 14 问可展开收起，咨询表单校验聚焦首错并成功受理", async () => {
    const user = userEvent.setup();
    renderApp("/");
    const faqButtons = within(screen.getByTestId("faq-list")).getAllByRole("button");
    expect(faqButtons).toHaveLength(14);
    const first = faqButtons[0];
    expect(first).toHaveAttribute("aria-expanded", "false");
    await user.click(first);
    expect(first).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(/试看片段可观看 90 秒/)).toBeVisible();
    await user.click(first);
    expect(first).toHaveAttribute("aria-expanded", "false");

    await user.click(screen.getByRole("button", { name: "提交咨询" }));
    expect(screen.getByText("称呼需为 2–20 个字符")).toBeInTheDocument();
    expect(screen.getByLabelText("称呼")).toHaveFocus();
    await user.type(screen.getByLabelText("称呼"), "王工");
    await user.type(screen.getByLabelText("联系方式"), "not-valid");
    await user.click(screen.getByRole("button", { name: "提交咨询" }));
    expect(screen.getByText("请输入 11 位手机号或合法邮箱")).toBeInTheDocument();
    expect(screen.getByLabelText("联系方式")).toHaveFocus();
    await user.clear(screen.getByLabelText("联系方式"));
    await user.type(screen.getByLabelText("联系方式"), "13800001234");
    await user.click(screen.getByRole("button", { name: "提交咨询" }));
    expect(screen.getByTestId("consult-success")).toBeInTheDocument();
    expect(screen.getByTestId("consult-receipt")).toHaveTextContent(/^ZX-\d{8}-[0-9A-Z]{4}$/);
  });
});
