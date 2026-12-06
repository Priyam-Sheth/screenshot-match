import { describe, expect, it } from "vitest";
import {
  activityLogSeed,
  calculateFees,
  calculateOutcomes,
  defaultLimits,
  fundFor,
  movePermission,
  scenarios,
} from "@/data/scenarios";
import { freshDemoSettings, restoreDemoSettings } from "@/context/demo-state";
import { formatMoney } from "@/lib/money";

describe("Supplied scenario amounts, stored as integer fils", () => {
  it("balances Arjun against his AED 12,000 salary", () => {
    const s = scenarios.arjun;
    expect(s.salary).toBe(1_200_000);
    expect(s.pots).toEqual({ bills: 580_000, home: 150_000, safety: 120_000, grow: 20_000 });
    expect(s.leftToSpend).toBe(330_000);
    expect(Object.values(s.pots).reduce((a, b) => a + b, s.leftToSpend)).toBe(s.salary);
  });
  it("balances Farah against her AED 28,000 household salary", () => {
    const s = scenarios.farah;
    expect(s.salary).toBe(2_800_000);
    expect(s.pots).toEqual({ bills: 1_900_000, home: 450_000, safety: 150_000, grow: 100_000 });
    expect(s.leftToSpend).toBe(200_000);
    expect(Object.values(s.pots).reduce((a, b) => a + b, s.leftToSpend)).toBe(s.salary);
  });
  it("keeps Arjun bill and home line items equal to their pots", () => {
    expect(scenarios.arjun.bills.map((row) => row.amount)).toEqual([450_000, 65_000, 65_000]);
    expect(scenarios.arjun.home.map((row) => row.amount)).toEqual([150_000]);
  });
  it("keeps Farah bill and home line items equal to their pots", () => {
    expect(scenarios.farah.bills.map((row) => row.amount)).toEqual([
      950_000, 400_000, 250_000, 180_000, 120_000,
    ]);
    expect(scenarios.farah.home.map((row) => row.amount)).toEqual([200_000, 250_000]);
  });
  it("protects the four specified Farah expenses", () => {
    expect(scenarios.farah.protected.map((row) => row.amount)).toEqual([
      950_000, 400_000, 250_000, 200_000,
    ]);
  });
  it("sets Arjun Safety balance and target at AED 4,000 and AED 17,400", () => {
    expect(scenarios.arjun.safetyBalance).toBe(400_000);
    expect(scenarios.arjun.safetyTarget).toBe(1_740_000);
    expect(scenarios.arjun.safetyMonths).toBe(3);
    expect(scenarios.arjun.safetyTarget).toBe(scenarios.arjun.pots.bills * 3);
  });
  it("sets Farah Safety balance and target at AED 22,000 and AED 57,000", () => {
    expect(scenarios.farah.safetyBalance).toBe(2_200_000);
    expect(scenarios.farah.safetyTarget).toBe(5_700_000);
    expect(scenarios.farah.safetyTarget).toBe(scenarios.farah.pots.bills * 3);
  });
  it("limits Arjun starter Grow to AED 100–500 in AED 50 steps", () => {
    expect(scenarios.arjun.growRange).toEqual({ min: 10_000, max: 50_000, step: 5_000 });
  });
  it("preserves the seeded November money entries", () => {
    expect(activityLogSeed.map((entry) => entry.amount)).toEqual([120_000, undefined, 20_000]);
  });
});

describe("Illustrative outcomes and fees", () => {
  it("reproduces the AED 200 per month bad year first example", () => {
    expect(calculateOutcomes(20_000)).toEqual({
      example: true,
      paidIn: 240_000,
      bad: { value: 228_000, change: -12_000 },
      typical: { value: 249_600, change: 9_600 },
      good: { value: 259_200, change: 19_200 },
    });
  });
  it("recalculates 12 months and all supplied ratios for a changed Grow amount", () => {
    expect(calculateOutcomes(100_000)).toEqual({
      example: true,
      paidIn: 1_200_000,
      bad: { value: 1_140_000, change: -60_000 },
      typical: { value: 1_248_000, change: 48_000 },
      good: { value: 1_296_000, change: 96_000 },
    });
  });
  it("charges the supplied AED 0.53 monthly fee at AED 200", () => {
    expect(calculateFees(20_000)).toEqual({
      example: true,
      plan: 0,
      conversion: 50,
      fund: 3,
      total: 53,
    });
  });
  it("charges the supplied AED 2.67 monthly fee at AED 1,000", () => {
    expect(calculateFees(100_000)).toEqual({
      example: true,
      plan: 0,
      conversion: 250,
      fund: 17,
      total: 267,
    });
  });
  it("charges conversion only on the converted amount", () => {
    expect(calculateFees(100_000, 20_000).conversion).toBe(50);
    expect(calculateFees(100_000, 0).total).toBe(17);
  });
  it("keeps the zero-money trial at zero", () => {
    expect(calculateFees(0).total).toBe(0);
    expect(calculateOutcomes(0).paidIn).toBe(0);
  });
  it("rejects fractional fils and negative investment amounts", () => {
    expect(() => calculateFees(0.5)).toThrow(RangeError);
    expect(() => calculateOutcomes(-100)).toThrow(RangeError);
  });
});

describe("Specified money rendering", () => {
  it("uses AED comma thousands without unnecessary decimals", () => {
    expect(formatMoney(1_200_000).visible).toBe("AED 12,000");
  });
  it("preserves nonzero fils as two decimals", () => {
    expect(formatMoney(53).visible).toBe("AED 0.53");
  });
  it("retains a minus sign for a loss", () => {
    expect(formatMoney(-12_000).visible).toBe("−AED 120");
  });
});

describe("Approval boundaries and demo settings", () => {
  it("classifies pot moves up to AED 500 as alone and asks above", () => {
    expect(defaultLimits.aloneUpTo).toBe(50_000);
    expect(movePermission(50_000, "safety")).toBe("alone");
    expect(movePermission(50_001, "safety")).toBe("ask");
  });
  it("always asks for additional Grow money", () => {
    expect(defaultLimits.growAlwaysAsks).toBe(true);
    expect(movePermission(100, "grow")).toBe("ask");
  });
  it("routes a single move above AED 10,000 to the adviser", () => {
    expect(defaultLimits.adviserAbove).toBe(1_000_000);
    expect(movePermission(1_000_000, "home")).toBe("ask");
    expect(movePermission(1_000_001, "home")).toBe("adviser");
    expect(movePermission(1_000_001, "grow")).toBe("adviser");
  });
  it("respects the halal fund choice", () => {
    expect(fundFor("yes")).not.toBe(fundFor("no"));
    expect(fundFor("not sure")).toBe(fundFor("yes"));
  });
  it("never starts with an approved investment or a skipped month", () => {
    expect(freshDemoSettings().approvedPlan).toBeNull();
    expect(freshDemoSettings().skippedMonth).toBe(false);
    expect(freshDemoSettings().halal).toBe("not sure");
  });
  it.each([100, 115, 130] as const)("restores the allowed %s percent text size", (textSize) => {
    const state = {
      ...freshDemoSettings(),
      textSize,
      reduceMotion: true,
      reduceTransparency: true,
      halal: "yes" as const,
      story: "farah" as const,
      skippedMonth: true,
    };
    expect(restoreDemoSettings(JSON.stringify(state))).toEqual(state);
  });
  it("restores an explicitly approved plan without inventing one", () => {
    const state = {
      ...freshDemoSettings(),
      approvedPlan: {
        story: "arjun" as const,
        pots: { ...scenarios.arjun.pots },
        leftToSpend: scenarios.arjun.leftToSpend,
      },
    };
    expect(restoreDemoSettings(JSON.stringify(state)).approvedPlan).toEqual(state.approvedPlan);
  });
  it("resets corrupt or unsupported session state", () => {
    expect(restoreDemoSettings("{")).toEqual(freshDemoSettings());
    expect(restoreDemoSettings(JSON.stringify({ ...freshDemoSettings(), textSize: 150 }))).toEqual(
      freshDemoSettings(),
    );
    expect(restoreDemoSettings(null)).toEqual(freshDemoSettings());
  });
});
