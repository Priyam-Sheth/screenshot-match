import { beforeEach, describe, expect, it } from "vitest";
import { demoDates } from "@/data/demo-month";
import { fitPlanToSalary } from "@/state/payday-plan";
import { homeContext } from "@/lib/home-context";
import { planRemainder, useAppStore, walletTotal } from "@/state/store";

const app = () => useAppStore.getState();
const wallet = () => app().wallets[app().story];

beforeEach(() => app().reset());

describe("payday pre-approval", () => {
  it("waits for the expected salary and runs exactly once with the approved split", () => {
    const opening = structuredClone(wallet());
    expect(app().approvePlan()).toBe(false);
    expect(app().preapprovePlan()).toBe(true);
    expect(app().preapprovePlan()).toBe(false);
    expect(wallet()).toEqual(opening);
    app().updatePart("grow", 500_00);
    expect(wallet().draft.grow).toBe(200_00);
    app().setDemoDate(demoDates.payday);
    expect(wallet()).toMatchObject({
      approved: true,
      approvedOn: demoDates.preview,
      appliedOn: demoDates.payday,
      receivedSalary: 1_200_000,
      planHeld: false,
    });
    expect(wallet().bigPayments[0]?.balance).toBe(1_350_000);
    expect(wallet().managedBalance).toBe(opening.managedBalance + 20_000);
    const after = walletTotal(wallet());
    app().setDemoDate(demoDates.payday);
    expect(walletTotal(wallet())).toBe(after);
    expect(wallet().history.filter((entry) => entry.id === "plan-grow")).toHaveLength(1);
    app().setDemoDate(demoDates.preview);
    expect(wallet()).toEqual(opening);
    app().setDemoDate(demoDates.payday);
    expect(walletTotal(wallet())).toBe(after);
  });

  it("cancels the authorization before payday without taking money or funding pots", () => {
    const opening = wallet();
    expect(app().preapprovePlan()).toBe(true);
    app().cancelPreapproval();
    app().setDemoDate(demoDates.payday);
    expect(wallet().approved).toBe(false);
    expect(wallet().cash).toBe(opening.cash + 1_200_000);
    expect(wallet().bigPayments).toEqual(opening.bigPayments);
    expect(wallet().managedBalance).toBe(opening.managedBalance);
  });

  it("holds the plan for a lower salary and changes Spend before touching Grow", () => {
    const opening = wallet();
    expect(app().preapprovePlan()).toBe(true);
    app().setLowerSalary(true);
    app().setDemoDate(demoDates.payday);
    expect(wallet()).toMatchObject({ approved: false, planHeld: true, receivedSalary: 1_140_000 });
    expect(homeContext("arjun", wallet(), demoDates.payday, true)).toEqual({
      state: "held",
      lowerSalary: true,
    });
    expect(wallet().cash).toBe(opening.cash + 1_140_000);
    expect(wallet().bigPayments).toEqual(opening.bigPayments);
    expect(wallet().notifications[0]).toMatchObject({ amount: 60_000 });
    expect(planRemainder("arjun", wallet())).toBe(270_000);
    expect(app().approvePlan()).toBe(true);
    expect(wallet().bigPayments[0]?.balance).toBe(1_350_000);
    expect(wallet().draft.grow).toBe(20_000);
    const draft = { bills: 800_000, family: 100_000, safety: 100_000, grow: 80_000 };
    expect(fitPlanToSalary(draft, 1_030_000)).toEqual({ ...draft, grow: 30_000 });
  });
});
