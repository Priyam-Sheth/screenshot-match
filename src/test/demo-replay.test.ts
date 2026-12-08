import { beforeEach, describe, expect, it } from "vitest";
import { demoDates, demoMoments, monthSpending, presenterMoments } from "@/data/demo-month";
import { scenarios } from "@/data/scenarios";
import { appMoney } from "@/lib/app-money";
import {
  holdingsValue,
  planTransferFee,
  setAsideValue,
  useAppStore,
  walletTotal,
} from "@/state/store";

const app = () => useAppStore.getState();
const active = () => app().wallets[app().story];

beforeEach(() => app().reset());

it("offers the dates for the active persona in presentation order", () => {
  expect(presenterMoments("arjun").map(({ label }) => label)).toEqual([
    "Preview",
    "Payday",
    "Mid-month",
    "Rent cheque",
    "Recap",
  ]);
  expect(presenterMoments("farah").map(({ label }) => label)).toEqual([
    "Preview",
    "Payday",
    "School fees",
    "Mid-month",
    "Recap",
  ]);
});

describe("replaying the demo month", () => {
  for (const story of ["arjun", "farah"] as const) {
    for (const language of ["en", "ar"] as const) {
      it.each([false, true])(
        `balances every ${story} date in ${language}, approval %s`,
        (approved) => {
          app().setStory(story);
          app().setPreferences({ language });
          const opening = active();
          const withdraw = approved ? opening.draft.family + planTransferFee(opening.draft) : 0;
          const visited = new Map<string, number>();
          for (const { day } of demoMoments) {
            app().setDemoDate(day);
            if (approved && day === demoDates.payday) expect(app().approvePlan()).toBe(true);
            const wallet = active();
            const salary = day >= demoDates.payday ? scenarios[story].salary : 0;
            const spending = monthSpending(story)
              .filter((entry) => entry.date <= day)
              .reduce((sum, entry) => sum + entry.amount, 0);
            const bigPayment =
              story === "arjun"
                ? { day: demoDates.rent, amount: 1_350_000 }
                : { day: demoDates.schoolFees, amount: 2_800_000 };
            const paid = approved && day >= bigPayment.day ? bigPayment.amount : 0;
            const expected =
              walletTotal(opening) +
              salary +
              spending -
              (day >= demoDates.payday ? withdraw : 0) -
              paid;
            expect(walletTotal(wallet)).toBe(expected);
            expect(walletTotal(wallet)).toBe(
              wallet.cash + holdingsValue(wallet) + setAsideValue(wallet),
            );
            expect(appMoney(expected, "AED", false, language).amount).toMatch(/^[\d,.]+$/);
            expect(wallet.history.filter((item) => item.id === "salary-2026-12-28")).toHaveLength(
              salary ? 1 : 0,
            );
            if (!approved) {
              expect(wallet.pots).toEqual(opening.pots);
              expect(wallet.managedBalance).toBe(opening.managedBalance);
            }
            visited.set(day, expected);
          }
          for (const { day } of [...demoMoments].reverse()) {
            app().setDemoDate(day);
            expect(walletTotal(active())).toBe(visited.get(day));
          }
          app().setDemoDate(demoDates.recap);
          expect(walletTotal(active())).toBe(visited.get(demoDates.recap));
        },
      );
    }
  }

  it("uses the same date for both personas and posts each salary once", () => {
    app().setDemoDate(demoDates.midMonth);
    app().setStory("farah");
    const first = active().history;
    app().setStory("arjun");
    app().setStory("farah");
    expect(app().demoNow).toBe(demoDates.midMonth);
    expect(active().history).toEqual(first);
  });
});
