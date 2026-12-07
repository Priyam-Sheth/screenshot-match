import { beforeEach, describe, expect, it } from "vitest";
import { demoDates } from "@/data/demo-month";
import { shiftDay } from "@/lib/uae-dates";
import { spendCategories, spendingPace, spendToDate } from "@/lib/spend-pace";
import { planRemainder, useAppStore } from "@/state/store";

const app = () => useAppStore.getState();
beforeEach(() => app().reset());

describe("mid-month spending", () => {
  it.each([
    ["arjun", 164_218, 330_000, "on-track", 10_361],
    ["farah", 119_182, 200_000, "ahead", 5_051],
  ] as const)("uses %s’s approved spend and ledger", (story, spent, budget, status, daily) => {
    app().setStory(story);
    expect(app().preapprovePlan()).toBe(true);
    app().setDemoDate(demoDates.midMonth);
    const wallet = app().wallets[story];
    expect(spendToDate(wallet.history, demoDates.midMonth)).toBe(spent);
    expect(planRemainder(story, wallet)).toBe(budget);
    expect(spendingPace(spent, budget, demoDates.midMonth)).toMatchObject({
      status,
      daily,
      remaining: 16,
    });
    expect(wallet.notifications.find((note) => note.id === "mid-month-check")).toMatchObject({
      amount: spent,
      budget,
    });
    const categories = spendCategories(wallet.history, demoDates.midMonth);
    expect(categories.reduce((sum, item) => sum + item.current, 0)).toBe(spent);
    expect(categories.some((item) => item.previous > 0)).toBe(true);
  });

  it("uses the inclusive window and handles an exceeded or exhausted budget", () => {
    const check = (day: number) => spendingPace(0, 0, shiftDay(demoDates.payday, day - 1)).visible;
    expect([check(9), check(10), check(20), check(21)]).toEqual([false, true, true, false]);
    expect(spendingPace(351_240, 330_000, demoDates.midMonth)).toMatchObject({
      status: "over",
      over: 21_240,
      daily: 0,
    });
    expect(spendingPace(0, 0, demoDates.recap)).toMatchObject({
      status: "on-track",
      daily: 0,
      remaining: 0,
    });
  });

  it("preserves dismissal on date changes and skips budget notifications without approval", () => {
    app().setDemoDate(demoDates.midMonth);
    expect(app().wallets.arjun.notifications.some((note) => note.id === "mid-month-check")).toBe(
      false,
    );
    app().updateWallet({ halfwayDismissed: true });
    app().setDemoDate(demoDates.payday);
    app().setDemoDate(demoDates.midMonth);
    expect(app().wallets.arjun.halfwayDismissed).toBe(true);
  });
});
