import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Faq } from "@/landing/closing";
import { landingCopy, oppositeLanguage } from "@/landing/copy";
import { Headline } from "@/landing/kinetics";
import { landingAmount } from "@/landing/format";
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
    const ar = landingCopy.ar;
    render(<Headline id="reduced-title" lines={ar.headline} words={ar.words} />);
    expect(
      screen.getByRole("heading", { name: "يوم راتب واحد. موافقة واحدة. شهرك مرتّب." }),
    ).toBeVisible();
    expect(screen.getByText("مرتّب.")).toBeVisible();
  } finally {
    window.matchMedia = original;
  }
});
