import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { DRAFT_KEY, loadDraft } from "../lib/draft";
import EnterprisePage from "./EnterprisePage";

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="search">{location.search}</output>;
}

function renderEnterprise(initialEntry = "/enterprise?step=1&people=10") {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <EnterprisePage />
      <LocationProbe />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
});

describe("EnterprisePage 团购报价与报名", () => {
  it("报价器拒绝非档位人数并显示阶梯总价；发票错误聚焦首字段且停留在第 2 步", async () => {
    const user = userEvent.setup();
    renderEnterprise();
    expect(screen.getByTestId("quote-total")).toHaveTextContent("¥11,800");
    const peopleInput = screen.getByTestId("quote-people");
    await user.clear(peopleInput);
    await user.type(peopleInput, "7");
    expect(screen.getByTestId("quote-error")).toHaveTextContent("可选人数为 5、10、20、50");
    expect(screen.queryByTestId("quote-result")).not.toBeInTheDocument();
    await user.clear(peopleInput);
    await user.type(peopleInput, "50");
    expect(screen.getByTestId("quote-total")).toHaveTextContent("¥49,000");
    expect(screen.getByTestId("search")).toHaveTextContent("people=50");

    await user.click(screen.getByTestId("signup-next-1"));
    await waitFor(() => expect(screen.getByTestId("step-heading")).toHaveTextContent("第 2 步"));
    expect(screen.getByTestId("search")).toHaveTextContent("step=2");
    expect(screen.getByTestId("search")).toHaveTextContent("people=50");

    await user.click(screen.getByTestId("signup-next-2"));
    expect(screen.getByText("发票抬头需为 2–60 个字符")).toBeInTheDocument();
    expect(screen.getByLabelText("发票抬头")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("发票抬头")).toHaveFocus();
    expect(screen.getByTestId("signup-step-2")).toBeInTheDocument();

    await user.type(screen.getByLabelText("发票抬头"), "岭风（虚构）能源科技有限公司");
    await user.type(screen.getByLabelText("税号"), "91330100ma2abcde12");
    expect(screen.getByLabelText("税号")).toHaveValue("91330100MA2ABCDE12");
    await user.type(screen.getByLabelText("接收邮箱"), "finance@example.test");
    await user.click(screen.getByTestId("signup-next-2"));
    await waitFor(() => expect(screen.getByTestId("step-heading")).toHaveTextContent("第 3 步"));
    expect(screen.getByTestId("signup-total")).toHaveTextContent("¥49,000");
  });

  it("草稿写入 localStorage 并在重新打开后恢复，提交生成 LF 编号且清除草稿", async () => {
    const user = userEvent.setup();
    const view = renderEnterprise("/enterprise?step=1&people=10");
    await user.click(screen.getByTestId("signup-people-5"));
    expect(screen.getByTestId("search")).toHaveTextContent("people=5");
    await user.click(screen.getByTestId("signup-next-1"));
    await waitFor(() => expect(screen.getByTestId("step-heading")).toHaveTextContent("第 2 步"));
    await user.type(screen.getByLabelText("发票抬头"), "海风运维（虚构）有限公司");
    await user.type(screen.getByLabelText("税号"), "123456789012345678");
    await user.type(screen.getByLabelText("接收邮箱"), "ops@example.test");
    await waitFor(() => expect(window.localStorage.getItem(DRAFT_KEY)).not.toBeNull());
    const saved = loadDraft(window.localStorage);
    expect(saved).not.toBeNull();
    expect(saved?.people).toBe(5);
    expect(saved?.invoice.title).toBe("海风运维（虚构）有限公司");
    view.unmount();

    renderEnterprise("/enterprise?step=2&people=5");
    expect(screen.getByTestId("draft-restored")).toHaveTextContent("已恢复上次报名草稿");
    expect(screen.getByLabelText("发票抬头")).toHaveValue("海风运维（虚构）有限公司");
    expect(screen.getByLabelText("税号")).toHaveValue("123456789012345678");
    expect(screen.getByLabelText("接收邮箱")).toHaveValue("ops@example.test");
    await user.click(screen.getByTestId("signup-next-2"));
    await waitFor(() => expect(screen.getByTestId("step-heading")).toHaveTextContent("第 3 步"));
    expect(screen.getByTestId("signup-total")).toHaveTextContent("¥6,400");
    await user.click(screen.getByTestId("submit-enrollment"));
    await waitFor(() => expect(screen.getByTestId("signup-success")).toBeInTheDocument());
    expect(screen.getByTestId("enrollment-id")).toHaveTextContent(/^LF-\d{8}-[0-9A-Z]{4}$/);
    expect(window.localStorage.getItem(DRAFT_KEY)).toBeNull();
  });
});
