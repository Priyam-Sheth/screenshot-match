import { beforeEach, describe, expect, it } from "vitest";
import { demoDates } from "@/data/demo-month";
import {
  confirmedProfileCheck,
  defaultProfile,
  firstFundStep,
  newProfile,
  profileOutcomes,
  profileUnderstanding,
  recommendPlan,
  willingnessStepComplete,
} from "@/lib/money-profile/rules";
import { useAppStore } from "@/state/store";

const arjun = defaultProfile("arjun");
const farah = defaultProfile("farah");

describe("money profile recommendations", () => {
  it("reproduces all five allocations for both default profiles", () => {
    expect(recommendPlan("arjun", arjun)).toMatchObject({
      plan: { bills: 580_000, family: 150_000, safety: 120_000, grow: 20_000 },
      spend: 330_000,
      band: "starter",
      mix: "Balanced",
    });
    expect(recommendPlan("farah", farah)).toMatchObject({
      plan: { bills: 1_900_000, family: 450_000, safety: 150_000, grow: 100_000 },
      spend: 200_000,
      band: "building",
      mix: "Steady",
    });
  });

  it.each([
    [2.99, "long", "starter"],
    [3, "long", "building"],
    [5.99, "long", "building"],
    [6, "medium", "building"],
    [6, "long", "full"],
  ] as const)("puts a %s-month cushion and %s horizon in %s", (cushionMonths, horizon, band) => {
    expect(
      recommendPlan("arjun", { ...arjun, facts: { ...arjun.facts, cushionMonths }, horizon }).band,
    ).toBe(band);
  });

  it("keeps family covered when it is supporting dependants and income is changing", () => {
    const changing = { ...arjun, stability: "changing" as const };
    expect(recommendPlan("arjun", changing)).toMatchObject({
      target: 6,
      suggestedGrow: 0,
      hasDependants: true,
      plan: { grow: 0, family: 150_000 },
    });
    expect(
      recommendPlan("arjun", { ...changing, facts: { ...changing.facts, cushionMonths: 6 } }).band,
    ).toBe("full");
  });

  it("moves Grow into Safety for a short horizon or a decision to wait", () => {
    for (const answers of [
      { ...arjun, horizon: "medium" as const },
      { ...arjun, notYet: true },
    ]) {
      expect(recommendPlan("arjun", answers)).toMatchObject({
        plan: { safety: 140_000, grow: 0 },
        spend: 330_000,
      });
    }
  });

  it("uses Balanced when Growth conflicts with selling everything", () => {
    expect(recommendPlan("arjun", { ...arjun, mix: "Growth", reaction: "sell-all" })).toMatchObject(
      { mix: "Balanced", adjusted: true },
    );
    expect(recommendPlan("arjun", { ...arjun, mix: "Growth", reaction: "wait" })).toMatchObject({
      mix: "Growth",
      adjusted: false,
    });
    expect(
      recommendPlan("arjun", { ...arjun, mix: "Growth", reaction: "sell-some" }),
    ).toMatchObject({
      mix: "Balanced",
      adjusted: true,
    });
    expect(recommendPlan("arjun", { ...arjun, mix: "Growth", reaction: undefined })).toMatchObject({
      mix: "Steady",
      adjusted: false,
    });
    expect(
      recommendPlan("arjun", {
        ...arjun,
        mix: "Growth",
        reaction: "sell-all",
        mixOverride: "Growth",
      }),
    ).toMatchObject({ mix: "Growth", adjusted: false });
  });

  it("keeps tolerance independent of capacity and lowers capacity when others rely on the income", () => {
    expect(recommendPlan("arjun", arjun)).toMatchObject({ capacity: "low", mix: "Balanced" });
    expect(recommendPlan("arjun", { ...arjun, dependants: ["self"] })).toMatchObject({
      capacity: "limited",
      mix: "Balanced",
    });
  });

  it("allows deliberate overrides above the band while preserving the budget ceiling", () => {
    expect(recommendPlan("arjun", { ...arjun, growOverride: 700_000 })).toMatchObject({
      overBand: true,
      plan: { grow: 140_000 },
      spend: 210_000,
    });
  });

  it("uses end-of-month contributions and separates illustrative loss from the typical result", () => {
    const [, balanced] = profileOutcomes(20_000, "short");
    if (!balanced) throw new Error("Missing Balanced outcome");
    expect(balanced.paid).toBe(240_000);
    expect(balanced.bad).toBeLessThan(balanced.paid);
    expect(balanced.typical).toBeGreaterThan(balanced.paid);
  });
});

describe("money profile persistence and consent", () => {
  beforeEach(() => useAppStore.getState().reset());

  it("asks for two answers and keeps explanations for wrong answers without blocking completion", () => {
    expect(firstFundStep({ draft: newProfile("arjun") })).toBe("questions");
    expect(profileUnderstanding(farah)).toEqual({ complete: true, needsExplanation: true });
    expect(firstFundStep({ saved: farah })).toBe("warning");
    expect(firstFundStep({ saved: farah, fundOrderCompleted: true })).toBe("ready");
    useAppStore.getState().saveMoneyProfile(farah);
    expect(useAppStore.getState().moneyProfiles.arjun?.saved).toEqual(farah);
  });

  it("clears the fund warning only when a buy completes", () => {
    const app = useAppStore.getState();
    app.saveMoneyProfile(arjun);
    expect(app.placeOrder("ISAC", "buy", 1, "AED")).toBeNull();
    expect(firstFundStep(useAppStore.getState().moneyProfiles.arjun)).toBe("warning");
    expect(app.placeOrder("ISAC", "buy", 50_000, "AED")).not.toBeNull();
    expect(firstFundStep(useAppStore.getState().moneyProfiles.arjun)).toBe("ready");
  });

  it("updates a draft after saving an edit and preserves a signature and the posted month", () => {
    const app = useAppStore.getState();
    app.saveMoneyProfile(arjun);
    app.saveMoneyProfile({ ...arjun, notYet: true });
    expect(useAppStore.getState().wallets.arjun.draft.grow).toBe(0);
    expect(app.preapprovePlan()).toBe(true);
    app.saveMoneyProfile(arjun);
    expect(useAppStore.getState().preapprovals.arjun?.draft.grow).toBe(0);
    app.setDemoDate(demoDates.payday);
    expect(useAppStore.getState().wallets.arjun).toMatchObject({
      approved: true,
      draft: { grow: 0 },
    });
  });

  it("leaves the plan and saved answers alone when a check is only shown", () => {
    const app = useAppStore.getState();
    app.saveMoneyProfile(arjun);
    app.patchMoneyProfile({ check: "income" });
    expect(useAppStore.getState().wallets.arjun.draft.grow).toBe(20_000);
    expect(useAppStore.getState().moneyProfiles.arjun?.saved?.stability).toBe("fine");
  });

  it("keeps the previous signature when the lower salary check updates the revised draft", () => {
    const app = useAppStore.getState();
    app.saveMoneyProfile(arjun);
    expect(app.preapprovePlan()).toBe(true);
    app.setLowerSalary(true);
    app.setDemoDate(demoDates.payday);
    const held = useAppStore.getState();
    expect(held.moneyProfiles.arjun?.check).toBe("income");
    app.saveMoneyProfile(confirmedProfileCheck(arjun, "income"));
    const confirmed = useAppStore.getState();
    expect(confirmed.preapprovals.arjun?.draft.grow).toBe(20_000);
    expect(confirmed.wallets.arjun).toMatchObject({
      draft: { grow: 0 },
      approved: false,
      planHeld: true,
    });
    expect(confirmed.wallets.arjun.bigPayments).toEqual(held.wallets.arjun.bigPayments);
  });
});

describe("required willingness answers", () => {
  it("accepts explicit zero answers and requires the complete set of responses", () => {
    expect(willingnessStepComplete("understanding", { ...arjun, pastReturns: 0 })).toBe(true);
    expect(willingnessStepComplete("goal", newProfile("arjun"))).toBe(false);
    expect(willingnessStepComplete("outcomes", { ...newProfile("arjun"), mix: "Steady" })).toBe(
      false,
    );
    expect(willingnessStepComplete("preferences", { ...newProfile("arjun"), halal: "no" })).toBe(
      true,
    );
  });
});
