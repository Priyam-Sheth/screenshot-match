import { describe, expect, it } from "vitest";
import { aboveAdviserLimit, balanceMessage, duplicateProtectedIds, isProtectedNameTaken, planGap, scenarioPlan } from "@/lib/plan";
import { defaultLimits } from "@/data/scenarios";
import { defaultProtectedItems, freshDemoSettings, restoreDemoSettings } from "@/context/demo-state";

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
    expect(items.map((i) => [i.name, i.amount, i.on])).toEqual([["Rent", 950_000, true], ["School fees", 400_000, true], ["Trip home fund", 250_000, true], ["Family transfer", 200_000, true]]);
  });
  it("flags a second item with the same name, ignoring case and spaces", () => {
    const items = [...defaultProtectedItems(), { id: "x", name: "  rent ", amount: 100, on: true }];
    expect([...duplicateProtectedIds(items)]).toEqual(["x"]);
    expect(isProtectedNameTaken(defaultProtectedItems(), "school FEES")).toBe(true);
    expect(isProtectedNameTaken(defaultProtectedItems(), "Car loan")).toBe(false);
  });
});

describe("Approval limits", () => {
  it("sends a plan with any pot above AED 10,000 to the adviser", () => {
    expect(aboveAdviserLimit(scenarioPlan("farah"), defaultLimits.adviserAbove)).toBe(true);
    expect(aboveAdviserLimit(scenarioPlan("arjun"), defaultLimits.adviserAbove)).toBe(false);
  });
});

describe("Session restores plan state", () => {
  it("restores drafts, protected items and connection", () => {
    const state = { ...freshDemoSettings(), drafts: { farah: scenarioPlan("farah") }, connection: "altareq" as const };
    expect(restoreDemoSettings(JSON.stringify(state))).toEqual(state);
  });
  it("falls back to defaults for older sessions without plan fields", () => {
    const { drafts, protectedItems, connection, ...old } = freshDemoSettings();
    expect(restoreDemoSettings(JSON.stringify(old))).toEqual(freshDemoSettings());
  });
});
