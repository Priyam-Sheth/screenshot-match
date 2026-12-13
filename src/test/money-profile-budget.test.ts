import { describe, expect, it } from "vitest";
import { initialPlan } from "@/data/app-demo";
import { scenarios } from "@/data/scenarios";
import { seedBigPayments } from "@/lib/big-payments";
import { estimateBudget } from "@/lib/money-profile/budget";
import { defaultProfile, recommendPlan } from "@/lib/money-profile/rules";

const day = "2026-12-25";
const arjun = defaultProfile("arjun");

describe("capacity budget", () => {
  it("adds regular adjustments and puts one-off money in its own month", () => {
    const budget = estimateBudget(
      arjun.facts,
      {
        extraIncome: 25_000,
        extraExpenses: 10_000,
        incoming: { amount: 100_000, month: "2027-01" },
      },
      day,
    );
    expect(budget.current).toEqual({ month: "2026-12", income: 1_225_000, expenses: 740_000 });
    expect(budget.balance).toBe(485_000);
    expect(budget.months[1]).toEqual({ month: "2027-01", income: 1_325_000, expenses: 740_000 });
  });

  it("reserves money for a projected shortfall without counting a later bonus early", () => {
    const budget = estimateBudget(
      arjun.facts,
      {
        outgoing: { amount: 1_000_000, month: "2027-01" },
        incoming: { amount: 1_000_000, month: "2027-02" },
      },
      day,
    );
    expect(budget.reserve).toBe(530_000);
    expect(budget.balance).toBe(-60_000);
  });

  it("keeps a monthly plan within the recurring surplus even with a one-off bonus", () => {
    const profile = {
      ...arjun,
      budgetDay: day,
      budget: { extraExpenses: 465_000, incoming: { amount: 200_000, month: "2026-12" } },
      growOverride: 100_000,
    };
    expect(recommendPlan("arjun", profile).plan.grow).toBe(5_000);
  });

  it.each(["arjun", "farah"] as const)(
    "preserves %s’s canonical plan with a default budget",
    (story) => {
      const profile = defaultProfile(story);
      const school = seedBigPayments(story).find(({ kind }) => kind === "school");
      const facts = { ...profile.facts, schoolSetAside: school?.balance ?? 0 };
      const budget = estimateBudget(facts, {}, day);
      if (school) expect(budget.months[1]!.expenses).toBe(2_350_000);
      const recommendation = recommendPlan(story, {
        ...profile,
        facts,
        budget: {},
        budgetDay: day,
      });
      expect(recommendation.plan).toEqual(initialPlan(story));
      expect(recommendation.spend).toBe(scenarios[story].leftToSpend);
    },
  );
});
