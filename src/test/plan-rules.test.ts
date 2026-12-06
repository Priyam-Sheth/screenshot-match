import { describe, expect, it } from "vitest";
import {
  aboveAdviserLimit,
  balanceMessage,
  duplicateProtectedIds,
  isProtectedNameTaken,
  planGap,
  scenarioPlan,
} from "@/lib/plan";
import { defaultLimits, movePermission } from "@/data/scenarios";
import {
  defaultProtectedItems,
  freshDemoSettings,
  restoreDemoSettings,
} from "@/context/demo-state";

describe("Plan must add up to the salary", () => {
  it("proposes plans that match each salary", () => {
    expect(planGap("arjun", scenarioPlan("arjun"))).toBe(0);
    expect(planGap("farah", scenarioPlan("farah"))).toBe(0);
    expect(balanceMessage("arjun", scenarioPlan("arjun"))).toBeNull();
  });
  it("asks to add AED 300 when the plan is AED 300 short", () => {
    const p = scenarioPlan("arjun");
    p.pots.grow -= 30_000;
    expect(balanceMessage("arjun", p)).toBe("Add AED 300 to match your salary.");
  });
  it("asks to remove AED 300 when the plan is AED 300 over", () => {
    const p = scenarioPlan("farah");
    p.leftToSpend += 30_000;
    expect(balanceMessage("farah", p)).toBe("Remove AED 300 to match your salary.");
  });
});

describe("Protected items count once", () => {
  it("seeds Farah's four protected items, all on", () => {
    const items = defaultProtectedItems();
    expect(items.map((i) => [i.name, i.amount, i.on])).toEqual([
      ["Rent", 950_000, true],
      ["School fees", 400_000, true],
      ["Trip home fund", 250_000, true],
      ["Family transfer", 200_000, true],
    ]);
  });
  it("flags a second item with the same name, ignoring case and spaces", () => {
    const items = [...defaultProtectedItems(), { id: "x", name: "  rent ", amount: 100, on: true }];
    expect([...duplicateProtectedIds(items)]).toEqual(["x"]);
    expect(isProtectedNameTaken(defaultProtectedItems(), "school FEES")).toBe(true);
    expect(isProtectedNameTaken(defaultProtectedItems(), "Car loan")).toBe(false);
  });
});

describe("Approval limits", () => {
  it("keeps Farah's December plan within limits", () => {
    expect(aboveAdviserLimit(scenarioPlan("farah"), defaultLimits)).toBe(false);
  });
  it("escalates only a Grow investment strictly above the limit for user approvals", () => {
    const plan = scenarioPlan("arjun");
    plan.pots.grow = defaultLimits.adviserAbove;
    expect(aboveAdviserLimit(plan, defaultLimits)).toBe(false);
    plan.pots.grow += 1;
    expect(aboveAdviserLimit(plan, defaultLimits)).toBe(true);
  });
  it.each(["bills", "home", "safety"] as const)(
    "applies the %s limit only to copilot moves",
    (pot) => {
      const amount = defaultLimits.adviserAbove + 1;
      expect(movePermission(amount, pot, "copilot")).toBe("adviser");
      expect(movePermission(amount, pot, "you")).toBe("alone");
    },
  );
});

describe("Session restores plan state", () => {
  it("restores drafts, protected items and connection", () => {
    const state = {
      ...freshDemoSettings(),
      drafts: { farah: scenarioPlan("farah") },
      connection: "altareq" as const,
    };
    expect(restoreDemoSettings(JSON.stringify(state))).toEqual(state);
  });
  it("falls back to defaults for older sessions without plan fields", () => {
    const { drafts, protectedItems, connection, ...old } = freshDemoSettings();
    expect(restoreDemoSettings(JSON.stringify(old))).toEqual(freshDemoSettings());
  });
});
