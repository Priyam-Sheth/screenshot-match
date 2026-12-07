import { beforeEach, describe, expect, it } from "vitest";
import { demoDates } from "@/data/demo-month";
import { goldGrams, goldNisab, goldPrice, goldSpread, gramLabel, karatPrice } from "@/lib/gold";
import { useAppStore, walletTotal } from "@/state/store";

const app = () => useAppStore.getState();
const wallet = () => app().wallets[app().story];
beforeEach(() => app().reset());

describe("gold in the demo ledger", () => {
  it("uses the demo rate for grams, karat references and nisab", () => {
    expect(gramLabel(goldGrams(1_000))).toBe("0.0223");
    expect(gramLabel(goldGrams(10_000))).toBe("0.2232");
    expect(karatPrice(18)).toBe(33_600);
    expect(goldNisab()).toBe(3_808_000);
    expect(goldNisab(goldPrice + 100)).toBe(3_816_500);
  });

  it("rejects amounts below the minimum and reconciles the separately charged spread", () => {
    const opening = wallet();
    expect(app().buyGold(999)).toBe(false);
    expect(wallet()).toEqual(opening);
    expect(app().buyGold(1_000)).toBe(true);
    expect(wallet().cash).toBe(opening.cash - 1_000 - goldSpread(1_000));
    expect(wallet().holdings.find(({ ticker }) => ticker === "XAU")).toMatchObject({
      units: 0.022321,
      cost: 1_005,
    });
    expect(wallet().history[0]).toMatchObject({ amount: -1_005, goldGrams: 0.022321 });
    expect(walletTotal(wallet())).toBe(walletTotal(opening) - 5);
  });

  it("applies the signed Grow mix on payday and retains the original fee and Spend amounts", () => {
    const opening = wallet();
    expect(app().setGoldAllocation(25)).toBe(true);
    expect(app().preapprovePlan()).toBe(true);
    expect(app().setGoldAllocation(50)).toBe(false);
    expect(wallet().holdings).toEqual(opening.holdings);
    app().setDemoDate(demoDates.payday);
    expect(wallet().appliedGoldAllocation).toBe(25);
    expect(wallet().managedBalance).toBe(opening.managedBalance + 15_000);
    expect(wallet().holdings.find(({ ticker }) => ticker === "XAU")?.units).toBe(goldGrams(5_000));
    expect(wallet().history.find(({ id }) => id === "plan-gold")).toMatchObject({
      amount: -5_025,
      fee: 25,
    });
    app().setDemoDate(demoDates.midMonth);
    expect(wallet().notifications.find(({ id }) => id === "mid-month-check")?.budget).toBe(330_000);
  });
});
