import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QuestionsScreen, StarterScreen } from "@/components/plan/arjun-screens";
import { DemoProvider } from "@/context/demo-context";
import { demoSessionKey } from "@/context/demo-state";

const { navigate } = vi.hoisted(() => ({ navigate: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
  useNavigate: () => navigate,
  useLocation: ({ select }: { select: (value: { pathname: string }) => unknown }) =>
    select({ pathname: "/app/arjun/starter" }),
}));

afterEach(() => {
  navigate.mockClear();
  sessionStorage.clear();
});

describe("Arjun's starter plan", () => {
  it("uses a zero-investment cash recommendation when the money is needed within a year", () => {
    const questions = render(
      <DemoProvider>
        <QuestionsScreen />
      </DemoProvider>,
    );
    fireEvent.click(screen.getByRole("radio", { name: "A safety net" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("radio", { name: "Within a year" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("radio", { name: "Not sure yet" }));
    fireEvent.click(screen.getByRole("button", { name: "See my starter plan" }));
    expect(navigate).toHaveBeenCalledWith({ to: "/app/arjun/starter" });
    questions.unmount();

    render(
      <DemoProvider>
        <StarterScreen />
      </DemoProvider>,
    );
    expect(screen.getByText("Money you need within a year is safer in cash.")).toBeVisible();
    const saved = JSON.parse(sessionStorage.getItem(demoSessionKey)!);
    expect(saved.drafts.arjun.pots.grow).toBe(0);
    expect(saved.drafts.arjun.leftToSpend).toBe(350_000);
    expect(saved.approvedPlan).toBeNull();
  });

  it("keeps the slider and stepper in sync and recalculates fees, outcomes and leftover salary", () => {
    render(
      <DemoProvider>
        <StarterScreen />
      </DemoProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Increase Grow in AED" }));
    expect(screen.getByRole("slider")).toHaveValue("250");
    fireEvent.change(screen.getByRole("slider"), { target: { value: "500" } });

    expect(screen.getByRole("spinbutton")).toHaveValue(500);
    const badYear = screen.getByText("Bad year", { exact: true }).closest("li")!;
    expect(within(badYear).getByText("AED 5,700")).toBeVisible();
    expect(within(badYear).getByText("−AED 300")).toBeVisible();
    expect(screen.getByText("AED 1.33")).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("Grow changed to 500 UAE dirhams");
    const saved = JSON.parse(sessionStorage.getItem(demoSessionKey)!);
    expect(saved.drafts.arjun).toMatchObject({ pots: { grow: 50_000 }, leftToSpend: 300_000 });
    expect(saved.approvedPlan).toBeNull();
  });
});
