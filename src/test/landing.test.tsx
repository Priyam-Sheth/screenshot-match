import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CloseLanding, Faq } from "@/landing/closing";
import { oppositeLanguage } from "@/landing/copy";
import { FeatureTitle } from "@/landing/feature-sections";
import { features } from "@/landing/features-copy";
import { landingAmount } from "@/landing/format";
import { LandingHeader } from "@/landing/header";
import { Landing } from "@/landing/landing";
import { PlanBuilder } from "@/landing/plan-builder";
import { calculateMonth, defaultMonth, readMonthInputs, receiptAmounts } from "@/landing/plan-math";

describe("landing plan builder", () => {
  it("allocates every fils and keeps monthly rent stable across cheque schedules", () => {
    for (const cheques of [1, 2, 4, 12] as const) {
      const month = calculateMonth({ ...defaultMonth, cheques });
      expect(Object.values(month.parts).reduce((sum, part) => sum + part, 0)).toBe(
        defaultMonth.salary,
      );
      expect(month.rentPerPayday).toBe(450_000);
      expect(month.chequeAmount).toBe(defaultMonth.rent / cheques);
      expect(month.impossible).toBe(false);
    }
  });

  it("fits impossible costs without negative parts or inventing a transfer fee", () => {
    const salary = 500_000;
    const month = calculateMonth({ ...defaultMonth, salary, school: 2_500_000 });
    expect(month.impossible).toBe(true);
    expect(month.shortfall).toBeGreaterThan(0);
    expect(month.parts).toEqual({ bills: salary, family: 0, safety: 0, grow: 0, spend: 0 });
    expect(month.transferFee).toBe(0);
    expect(readMonthInputs({ ...defaultMonth, school: -1 })).toBeNull();
    expect(readMonthInputs({ ...defaultMonth, cheques: 3 })).toBeNull();
    expect(readMonthInputs(defaultMonth)).toStrictEqual(defaultMonth);
  });

  it("includes the example transfer fee inside spend", () => {
    const salary = 551_000;
    const month = calculateMonth({ ...defaultMonth, salary });
    expect(month.parts.family).toBe(defaultMonth.family);
    expect(month.parts.spend).toBeGreaterThanOrEqual(month.transferFee);
    expect(Object.values(month.parts).reduce((sum, part) => sum + part, 0)).toBe(salary);
  });
});

it("reconciles the prototype fee estimates in fils", () => {
  const { order, conversion, monthlyFund, annualFund, total } = receiptAmounts();
  expect(order + conversion + monthlyFund).toBe(267);
  expect(total).toBe(267);
  expect(annualFund).toBe(200);
});

it("formats Western digits in both languages and keeps fils", () => {
  expect(landingAmount(1_200_000, "en")).toBe("12,000");
  expect(landingAmount(1_200_000, "ar")).toBe("12,000");
  expect(landingAmount(827, "en")).toBe("8.27");
  expect(landingAmount(827, "ar")).toBe("8.27");
});

it("keeps the active public section on both language paths", () => {
  expect(oppositeLanguage("en", "#made-for-the-uae")).toBe("/ar#made-for-the-uae");
  expect(oppositeLanguage("ar", "#fees")).toBe("/#fees");
  expect(oppositeLanguage("ar", "")).toBe("/");
});

it("uses native FAQ controls and keeps every answer in the render", () => {
  const { container } = render(<Faq locale="en" />);
  const articles = container.querySelectorAll("details");
  expect(articles).toHaveLength(6);
  const question = screen.getByText("Does anything move without my approval?");
  expect(question.tagName).toBe("SUMMARY");
  expect(question.closest("details")).not.toHaveAttribute("open");
  fireEvent.click(question);
  expect(question.closest("details")).toHaveAttribute("open");
  expect(screen.getByText("Every plan needs your approval.", { exact: false })).toBeVisible();
});

it("renders the full bilingual heading with reduced motion", () => {
  const original = window.matchMedia;
  window.matchMedia = vi
    .fn()
    .mockReturnValue({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() });
  try {
    render(<FeatureTitle id="reduced-title" lines={features.ar.hero.title} primary />);
    expect(screen.getByRole("heading", { name: "يوم راتب واحد. موافقة واحدة." })).toBeVisible();
  } finally {
    window.matchMedia = original;
  }
});

it("updates the wordmark contrast and mobile action at the visible section", () => {
  let update = () => {};
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: () => void) {
        update = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockReturnValue({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
  );
  let scrolled = false;
  const layout = vi
    .spyOn(HTMLElement.prototype, "getBoundingClientRect")
    .mockImplementation(function getSectionRect(this: HTMLElement) {
      const hero = this.id === "landing-hero";
      const top = hero ? (scrolled ? -200 : 0) : scrolled ? 0 : 100;
      const height = hero ? 100 : 300;
      const rect = {
        x: 0,
        y: top,
        top,
        bottom: top + height,
        left: 0,
        right: 320,
        width: 320,
        height,
      };
      return { ...rect, toJSON: () => rect };
    });
  try {
    const { container } = render(
      <>
        <LandingHeader locale="en" />
        <section id="landing-hero" data-landing-theme data-theme="light" />
        <section id="test-dark" data-landing-theme data-theme="dark" />
      </>,
    );
    const header = container.querySelector(".landing-header");
    const bar = container.querySelector(".landing-mobile-app");
    expect(header).toHaveAttribute("data-theme", "light");
    expect(bar).toHaveAttribute("hidden");
    scrolled = true;
    act(update);
    expect(header).toHaveAttribute("data-theme", "dark");
    expect(bar).not.toHaveAttribute("hidden");
    expect(container.querySelector(".landing-sticky-qr svg")).toBeNull();
  } finally {
    layout.mockRestore();
    vi.unstubAllGlobals();
  }
});

it("generates an app QR when the desktop query matches", async () => {
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
  );
  try {
    const { container } = render(<LandingHeader locale="ar" />);
    const qr = container.querySelector(".landing-sticky-qr");
    expect(qr).toHaveAttribute("href", "/app?lang=ar");
    await waitFor(() => expect(qr?.querySelector("svg")).toBeInTheDocument());
  } finally {
    vi.unstubAllGlobals();
  }
});

it.each(["en", "ar"] as const)(
  "shows the final %s headline, app link and scannable QR",
  async (locale) => {
    const { container } = render(<CloseLanding locale={locale} />);
    const final = container.querySelector("#final")!;
    expect(final.querySelector("h2")).toBeVisible();
    const appLinks = final.querySelectorAll('a[href^="/app"]');
    expect(appLinks).toHaveLength(2);
    for (const link of appLinks) expect(link).toHaveAttribute("href", `/app?lang=${locale}`);
    expect(final.querySelector(".landing-final-copy a")).toBeVisible();
    await waitFor(() => expect(final.querySelector(".landing-qr svg")).toBeInTheDocument());
  },
);

it("shows the fee explaining the difference between Spend and Left to spend", () => {
  render(<PlanBuilder locale="en" />);
  const remainder = screen.getByText("Left to spend", { exact: false }).closest("dt");
  expect(remainder).toHaveTextContent("After fees");
  expect(remainder).toHaveTextContent("8.27");
});

it.each(["en", "ar"] as const)("pre-renders the %s headline and two disclosures", (locale) => {
  const markup = renderToStaticMarkup(<Landing locale={locale} />);
  expect(markup).toContain('<h1 id="landing-title"');
  expect(markup).not.toMatch(/\bExample\b|<input[^>]+type="number"/i);
  expect(
    markup.match(/(?:Prototype by EMLV Group 6 with demo data|نموذج تجريبي من المجموعة 6)/g),
  ).toHaveLength(2);
});

it("accepts keyboard-entered dirhams and keeps the previous plan on invalid amounts", () => {
  render(<PlanBuilder locale="en" />);
  const amount = screen.getByRole("textbox", { name: "Monthly salary (dirhams)" });
  const range = screen.getByRole("slider", { name: "Monthly salary" });
  fireEvent.focus(amount);
  fireEvent.change(amount, { target: { value: "١٨٠٠٠" } });
  fireEvent.keyDown(amount, { key: "Enter" });
  expect(range).toHaveValue("18000");
  fireEvent.change(amount, { target: { value: "999999999" } });
  fireEvent.blur(amount);
  expect(range).toHaveValue("18000");
  expect(amount).toHaveAttribute("aria-invalid", "true");
  expect(screen.getByText("Enter a whole amount from 5,000 to 60,000 dirhams.")).toBeVisible();
});
