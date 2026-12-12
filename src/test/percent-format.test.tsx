import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Performance } from "@/components/fintech/percent-display";
import { CopyContext, LanguageContext } from "@/i18n/language";
import { arabic } from "@/i18n/ar";
import { initialPlan, planPartIds } from "@/data/app-demo";
import { scenarios } from "@/data/scenarios";
import {
  percentOf,
  rateText,
  returnPercent,
  salaryShares,
  signedPercent,
  spokenPercent,
} from "@/lib/format/percent";

describe("performance and fee formatting", () => {
  it.each([
    [4.2, "+4.2%"],
    [-2.1, "−2.1%"],
    [0, "+0.0%"],
    [12.459, "+12.5%"],
  ])("formats %s as %s", (value, text) => {
    expect(signedPercent(value)).toBe(text);
  });
  it.each([
    [0, undefined],
    [4_999, undefined],
    [5_000, 10],
    [10_000, 5],
  ])("applies the 50-dirham threshold to %s fils", (base, expected) => {
    expect(returnPercent(500, base)).toBe(expected);
  });
  it("keeps precision for actual charges and annual rates", () => {
    expect(rateText(percentOf(750, 150_000))).toBe("0.5%");
    expect(rateText(0.12)).toBe("0.12%");
    expect(rateText(0.004)).toBe("<0.01%");
  });
  it("speaks the direction, rate and period in plain English", () => {
    expect(spokenPercent(-2.1, "1 month", "en")).toBe("down 2.1 percent over 1 month");
    expect(spokenPercent(4.2, "1 year", "en")).toBe("up 4.2 percent over 1 year");
  });
  it("isolates Western digits and the true minus in the Arabic change", () => {
    const { container } = render(
      <div dir="rtl">
        <LanguageContext.Provider value="ar">
          <CopyContext.Provider value={arabic}>
            <Performance amount={-31_000} base={1_476_190} period="1M" />
          </CopyContext.Provider>
        </LanguageContext.Provider>
      </div>,
    );
    expect(container.querySelector('[aria-hidden="true"] > bdi[dir="ltr"]')).toHaveTextContent(
      "(−2.1%)",
    );
    expect(screen.getByText(/انخفاض 2.1 بالمئة · شهر واحد/)).toBeInTheDocument();
  });
  it("retains the amount and period if it hides a tiny-base percentage", () => {
    const { container } = render(<Performance amount={500} base={1000} period="All time" />);
    expect(container.querySelector("[data-performance]")).toHaveTextContent("All time");
    expect(container.querySelector("[data-performance]")).not.toHaveTextContent("%");
  });
});

describe("salary shares", () => {
  it.each(["arjun", "farah"] as const)(
    "keeps %s's canonical amounts and a total share of 100 percent",
    (story) => {
      const values = [
        ...planPartIds.map((part) => initialPlan(story)[part]),
        scenarios[story].leftToSpend,
      ];
      expect(values).toEqual(
        story === "arjun"
          ? [580_000, 150_000, 120_000, 20_000, 330_000]
          : [1_900_000, 450_000, 150_000, 100_000, 200_000],
      );
      expect(
        salaryShares(values, scenarios[story].salary).reduce(
          (sum, share) => sum + Math.round(share * 10),
          0,
        ),
      ).toBe(1_000);
    },
  );
  it("rounds remainders deterministically and handles a missing salary", () => {
    expect(salaryShares([1, 1, 1], 3)).toEqual([33.4, 33.3, 33.3]);
    expect(salaryShares([1, 2], 0)).toEqual([0, 0]);
  });
});
