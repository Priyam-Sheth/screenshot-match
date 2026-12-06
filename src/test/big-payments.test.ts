import { beforeEach, describe, expect, it } from "vitest";
import { demoDates } from "@/data/demo-month";
import { planPartIds } from "@/data/app-demo";
import { scenarios } from "@/data/scenarios";
import { paydaysBefore, paymentStatus, requiredFunding, seedBigPayments } from "@/lib/big-payments";
import { planRemainder, useAppStore, walletTotal } from "@/state/store";

const app = () => useAppStore.getState();
const active = () => app().wallets[app().story];

beforeEach(() => app().reset());

describe("big payments", () => {
  it("calculates contributions against the paydays ahead and distinguishes coverage from shortfall", () => {
    const rent = seedBigPayments("arjun")[0]!;
    const longRent = seedBigPayments("farah")[0]!;
    expect(paydaysBefore(demoDates.preview, rent.due)).toBe(1);
    expect(requiredFunding(rent.amount, rent.balance, 1)).toBe(450_000);
    expect(paydaysBefore(demoDates.preview, longRent.due)).toBe(6);
    expect(requiredFunding(longRent.amount, longRent.balance, 6)).toBe(1_000_000);
    expect(paymentStatus(longRent, demoDates.preview)).toEqual({
      state: "track",
      remaining: 6_000_000,
    });
    expect(paymentStatus(rent, demoDates.rent)).toEqual({ state: "short", remaining: 450_000 });
    expect(paymentStatus({ ...rent, balance: rent.amount }, demoDates.payday)).toEqual({
      state: "covered",
      remaining: 0,
    });
  });

  it.each(["arjun", "farah"] as const)("keeps %s's five parts at the exact salary", (story) => {
    app().setStory(story);
    const wallet = active();
    const total = planPartIds.reduce(
      (sum, id) => sum + wallet.draft[id],
      planRemainder(story, wallet),
    );
    expect(total).toBe(scenarios[story].salary);
    expect(planRemainder(story, wallet)).toBe(story === "arjun" ? 330_000 : 200_000);
  });

  it.each([
    ["arjun", "rent", demoDates.rent, 1_350_000, "2027-04-15"],
    ["farah", "school-fees", demoDates.schoolFees, 2_800_000, "2027-05-04"],
  ] as const)(
    "pays %s's %s from its funded pot and rewinds the clearing",
    (story, id, clearingDay, amount, next) => {
      app().setStory(story);
      app().setDemoDate(demoDates.payday);
      expect(app().approvePlan()).toBe(true);
      expect(active().bigPayments.find((payment) => payment.id === id)?.balance).toBe(amount);
      app().setDemoDate(clearingDay);
      expect(active().bigPayments.find((payment) => payment.id === id)).toMatchObject({
        balance: 0,
        due: next,
      });
      expect(
        active().history.filter((entry) => entry.id === `cleared-${id}-${clearingDay}`),
      ).toEqual([expect.objectContaining({ paymentPot: id, amount: -amount })]);
      app().setDemoDate(demoDates.payday);
      expect(active().bigPayments.find((payment) => payment.id === id)?.balance).toBe(amount);
      app().setDemoDate(clearingDay);
      expect(
        active().history.filter((entry) => entry.id === `cleared-${id}-${clearingDay}`),
      ).toHaveLength(1);
    },
  );

  it("preserves total when money moves between cash and a big payment pot", () => {
    const starting = walletTotal(active());
    expect(app().moveBigPayment("rent", 50_000, true)).toBe(true);
    expect(app().moveBigPayment("rent", 10_000, false)).toBe(true);
    expect(active().bigPayments[0]?.balance).toBe(940_000);
    expect(walletTotal(active())).toBe(starting);
  });
});
