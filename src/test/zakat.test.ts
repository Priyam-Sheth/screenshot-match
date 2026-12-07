import { beforeEach, describe, expect, it } from "vitest";
import { demoDates } from "@/data/demo-month";
import { estimateZakat } from "@/lib/zakat";
import { useAppStore, walletTotal } from "@/state/store";

const app = () => useAppStore.getState();
const wallet = () => app().wallets[app().story];
beforeEach(() => app().reset());

describe("Zakat estimate", () => {
  it("uses the current value of 85 grams and treats meeting the nisab as eligible", () => {
    expect(estimateZakat([3_808_000], 0)).toEqual({
      eligible: 3_808_000,
      nisab: 3_808_000,
      above: true,
      amount: 95_200,
    });
    expect(estimateZakat([3_808_000], 0, 44_801)).toEqual({
      eligible: 3_808_000,
      nisab: 3_808_085,
      above: false,
      amount: 0,
    });
  });

  it("lets a large-payment pot be excluded and floors the net assets at zero", () => {
    expect(estimateZakat([3_000_000, 900_000], 0).amount).toBe(97_500);
    expect(estimateZakat([3_000_000], 0).amount).toBe(0);
    expect(estimateZakat([3_000_000, 900_000], 4_000_000).eligible).toBe(0);
  });

  it("only sets aside available cash with Halal on and a valid due date", () => {
    const opening = walletTotal(wallet());
    const cash = wallet().cash;
    expect(app().saveZakatPot(100_000, "2027-02-08")).toBe(false);
    app().updateWallet({ halalInvesting: true });
    expect(app().saveZakatPot(100_000, "2027-02-31")).toBe(false);
    expect(app().saveZakatPot(cash + 1, "2027-02-08")).toBe(false);
    expect(app().saveZakatPot(100_000, "2027-02-08")).toBe(true);
    expect(app().saveZakatPot(75_000, "2027-02-09")).toBe(true);
    expect(walletTotal(wallet())).toBe(opening);
    expect(wallet().cash).toBe(cash - 75_000);
    app().setDemoDate(demoDates.midMonth);
    expect(wallet().zakatPot).toEqual({ amount: 75_000, due: "2027-02-09" });
    expect(
      wallet()
        .history.filter((item) => item.title === "Zakat pot")
        .reduce((sum, item) => sum + item.amount, 0),
    ).toBe(75_000);
  });
});
