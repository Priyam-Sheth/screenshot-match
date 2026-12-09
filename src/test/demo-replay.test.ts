import { beforeEach, describe, expect, it } from "vitest";
import { demoDates, demoMoments, monthSpending, presenterMoments } from "@/data/demo-month";
import { scenarios } from "@/data/scenarios";
import { appMoney } from "@/lib/app-money";
import { homeContext } from "@/lib/home-context";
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

it.each([
  ["arjun", demoDates.rent, "rent", 1_350_000],
  ["farah", demoDates.schoolFees, "school", 2_800_000],
] as const)(
  "shows each %s status from the settled month",
  (story, paymentDate, paymentState, amount) => {
    app().setStory(story);
    const context = (day: string) =>
      homeContext(story, active(), day, Boolean(app().preapprovals[story]));
    expect(context("2026-12-24")).toEqual({ state: "countdown", days: 4 });
    expect(context(demoDates.preview)).toEqual({ state: "preview", days: 3 });
    expect(app().preapprovePlan()).toBe(true);
    expect(context(demoDates.preview)).toEqual({ state: "signed" });
    app().setDemoDate(demoDates.payday);
    expect(context(demoDates.payday)).toEqual({ state: "paid" });
    app().setDemoDate(paymentDate);
    expect(context(paymentDate)).toEqual({ state: paymentState, amount });
    app().setDemoDate(demoDates.midMonth);
    expect(context(demoDates.midMonth)).toMatchObject({ state: "mid-month" });
    app().setDemoDate(demoDates.recap);
    expect(context(demoDates.recap)).toEqual({ state: "recap" });
  },
);

it("keeps a held plan or an unfunded cheque out of the paid Home states", () => {
  expect(homeContext("arjun", { ...active(), planHeld: true }, demoDates.payday, true)).toEqual({
    state: "held",
    lowerSalary: false,
  });
  expect(homeContext("arjun", active(), demoDates.rent, false)).toEqual({ state: "rent" });
});

const personaChecks = [
  ["arjun", demoDates.preview, "preview", "plan-ready"],
  ["arjun", demoDates.payday, "paid", "salary-2026-12-28"],
  ["arjun", demoDates.midMonth, "mid-month", "mid-month-check"],
  ["arjun", demoDates.rent, "rent", "cleared-rent-2027-01-15"],
  ["arjun", demoDates.recap, "recap", "january-recap"],
  ["farah", demoDates.preview, "preview", "plan-ready"],
  ["farah", demoDates.payday, "paid", "salary-2026-12-28"],
  ["farah", demoDates.schoolFees, "school", "cleared-school-fees-2027-01-04"],
  ["farah", demoDates.midMonth, "mid-month", "mid-month-check"],
  ["farah", demoDates.recap, "recap", "january-recap"],
] as const;

it.each(personaChecks)("shows %s on %s and records %s (%s)", (story, day, state, notification) => {
  app().setStory(story);
  if (day !== demoDates.preview) expect(app().preapprovePlan()).toBe(true);
  app().setDemoDate(day);
  expect(homeContext(story, active(), day, Boolean(app().preapprovals[story])).state).toBe(state);
  expect(active().notifications.filter(({ id }) => id === notification)).toHaveLength(1);
});

it.each([
  ["arjun", demoDates.rent, "rent"],
  ["farah", demoDates.schoolFees, "school-fees"],
] as const)("keeps %s's unfunded payment due and sends a mid-month reminder", (story, day, id) => {
  app().setStory(story);
  app().setDemoDate(day);
  expect(active().notifications.some((item) => item.id === `due-${id}-${day}`)).toBe(true);
  expect(active().notifications.some((item) => item.id === `cleared-${id}-${day}`)).toBe(false);
  app().setDemoDate(demoDates.midMonth);
    const notice = active().notifications.find((item) => item.id === "mid-month-spend-review");
    expect(notice).toMatchObject({ body: "See what you’ve spent so far." });
    expect(notice?.budget).toBeUndefined();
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
