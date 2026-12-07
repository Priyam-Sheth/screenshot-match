import { beforeEach, describe, expect, it } from "vitest";
import { assetByTicker, currencyRates } from "@/data/app-demo";
import { scenarios } from "@/data/scenarios";
import { appMoney, percentage } from "@/lib/app-money";
import { initialRisk, managedMix, riskIndex, riskNames } from "@/lib/managed";
import {
  appSessionKey,
  holdingsValue,
  orderQuote,
  planCost,
  planRemainder,
  setAsideValue,
  transferFee,
  useAppStore,
  walletTotal,
} from "@/state/store";

const app = () => useAppStore.getState();
const wallet = () => app().wallets[app().story];
const balance = () => walletTotal(wallet());

beforeEach(() => {
  sessionStorage.clear();
  app().reset();
});

describe("Full app journeys", () => {
  it("opens Arjun's first plan, accepts a Grow edit, and applies the approved split once", () => {
    expect(app().locked).toBe(true);
    app().setLocked(false);
    expect(app().locked).toBe(false);
    app().jumpToPayday();
    const before = balance();
    const previousCash = wallet().cash;
    const previousGrow = wallet().managedBalance;
    app().updatePart("grow", 25000);
    expect(planRemainder("arjun", wallet())).toBe(325000);
    expect(wallet().approved).toBe(false);
    expect(wallet().managedBalance).toBe(previousGrow);
    expect(wallet().planTransferId).toBeNull();
    expect(app().approvePlan()).toBe(true);
    expect(wallet().managedBalance).toBe(previousGrow + 25000);
    expect(wallet().cash).toBe(previousCash - planCost(wallet().draft));
    expect(balance()).toBe(before - wallet().draft.family - transferFee);
    expect(wallet().transfers[0]!.id).toBe(wallet().planTransferId);
    expect(Object.keys(wallet().pots)).toEqual(["bills", "safety"]);
    expect(app().approvePlan()).toBe(false);
  });

  it("connects Farah, protects school fees, sends home, and completes the tracked transfer", () => {
    app().setStory("farah");
    const priorTotal = balance();
    app().connect("Emirates NBD");
    app().jumpToPayday();
    app().jumpToPayday();
    expect(wallet().history.filter((item) => item.id === "salary-2026-12-28")).toHaveLength(1);
    expect(balance()).toBe(priorTotal + scenarios.farah.salary);
    expect(wallet().connected && wallet().bank).toBe("Emirates NBD");
    app().updatePart("bills", 0);
    expect(wallet().draft.bills).toBe(scenarios.farah.pots.bills);
    expect(app().approvePlan()).toBe(true);
    const transfer = wallet().transfers[0]!;
    expect(transfer.recipient.city).toBe("Lahore, Pakistan");
    expect(transfer.amount).toBe(wallet().draft.family);
    expect(transfer.received).toBe(Math.round(transfer.amount * currencyRates.PKR));
    expect(wallet().history.find((item) => item.id === transfer.id)?.pending).toBe(true);
    expect(balance()).toBe(priorTotal + scenarios.farah.salary - transfer.amount - transferFee);
    expect(app().arrive()).toBe(true);
    expect(wallet().transfers[0]?.arrived).toBe(true);
    expect(wallet().history.find((item) => item.id === transfer.id)?.pending).toBe(false);
    expect(app().banner?.path).toBe(`/app/payments/tracking/${transfer.id}`);
    expect(app().arrive()).toBe(false);
  });

  it("uses the answers to recommend Balanced and retains the Sharia-screened mix for Grow", () => {
    const answers = { ...initialRisk, halal: true };
    const risk = riskNames[riskIndex(answers)]!;
    expect(risk).toBe("Balanced");
    app().updateWallet({ managed: { risk, halal: true }, halal: "yes" });
    expect(wallet().managed).toEqual({ risk: "Balanced", halal: true });
    expect(managedMix(risk, true).map((part) => part.name)).toEqual([
      "Sharia-screened equities",
      "Sukuk",
      "Gold",
    ]);
    expect(managedMix("Adventurous", false).find((part) => part.name === "Crypto")?.value).toBe(5);
    expect(riskNames[riskIndex({ ...answers, horizon: 0 })]).toBe("Cautious");
  });

  it("finds the ETF, executes an AED 500 buy, debits the quote, and adds an activity row", () => {
    const asset = assetByTicker("ISAC")!;
    expect(asset.name).toBe("iShares MSCI World");
    const beforeCash = wallet().cash;
    const beforeUnits = wallet().holdings.find(({ ticker }) => ticker === "ISAC")!.units;
    const beforeTotal = balance();
    const quote = orderQuote(asset, "buy", 50000, "AED");
    const order = app().placeOrder(asset.ticker, "buy", 50000, "AED");
    expect(order?.amount).toBe(-quote.total);
    expect(wallet().cash).toBe(beforeCash - quote.total);
    expect(wallet().holdings.find(({ ticker }) => ticker === "ISAC")!.units).toBeCloseTo(
      beforeUnits + quote.units,
      4,
    );
    expect(wallet().history[0]).toEqual(order);
    expect(beforeTotal - balance()).toBeCloseTo(quote.execution + quote.conversion, -1);
  });

  it("freezes and unfreezes the card without changing the balance", () => {
    const prior = balance();
    app().updateWallet({ card: { ...wallet().card, frozen: true } });
    expect(wallet().card.frozen).toBe(true);
    app().updateWallet({ card: { ...wallet().card, frozen: false } });
    expect(wallet().card.frozen).toBe(false);
    expect(balance()).toBe(prior);
  });

  it("rejects orders with insufficient cash, then succeeds after an approved AlTareq deposit", () => {
    const before = balance();
    expect(app().placeOrder("ISAC", "buy", 6000000, "AED")).toBeNull();
    expect(app().placeOrder("ISAC", "buy", 900, "AED")).toBeNull();
    expect(balance()).toBe(before);
    expect(app().addCash(7000547, "ADCB")).toBe(true);
    expect(balance()).toBe(before + 7000547);
    expect(app().placeOrder("ISAC", "buy", 6000000, "AED")).not.toBeNull();
    expect(
      wallet()
        .history.slice(0, 2)
        .map((entry) => entry.category),
    ).toEqual(["Buy order", "AlTareq"]);
  });

  it("persists changes per persona and resets all settings and both accounts to the seed", async () => {
    const starting = structuredClone(app().wallets);
    app().setStory("farah");
    app().addCash(45071, "Mashreq");
    app().setPreferences({ hiddenAmounts: true, reduceMotion: true, faceId: false });
    expect(JSON.parse(sessionStorage.getItem(appSessionKey)!).state.story).toBe("farah");
    expect(JSON.parse(sessionStorage.getItem(appSessionKey)!).state.wallets.farah.cash).toBe(
      starting.farah.cash + 45071,
    );
    expect(app().wallets.arjun).toEqual(starting.arjun);
    await useAppStore.persist.rehydrate();
    expect(wallet().bank).toBe("Mashreq");
    app().reset();
    expect(app().wallets).toEqual(starting);
    expect(app().story).toBe("arjun");
    expect(app().hiddenAmounts).toBe(false);
    expect(app().faceId).toBe(true);
    expect(app().locked).toBe(true);
  });
});

describe("Accounting and amount presentation", () => {
  it("keeps total equal to cash, current holdings and pots when money moves internally", () => {
    const initial = balance();
    expect(app().move("cash", "safety", 12650)).toBe(true);
    expect(app().move("safety", "cash", 3906)).toBe(true);
    expect(app().move("cash", "bills", wallet().cash + 1)).toBe(false);
    expect(balance()).toBe(initial);
    expect(walletTotal(wallet())).toBe(
      wallet().cash + holdingsValue(wallet()) + setAsideValue(wallet()),
    );
  });

  it("keeps the adviser threshold for Grow out of other user-approved parts", () => {
    app().setStory("farah");
    app().jumpToPayday();
    expect(wallet().draft.bills).toBeGreaterThan(wallet().limits.adviserAbove);
    expect(app().approvePlan()).toBe(true);
    app().reset();
    app().jumpToPayday();
    app().updateWallet({ limits: { ...wallet().limits, adviserAbove: 10000 } });
    expect(app().approvePlan()).toBe(false);
  });

  it("does not reserve a fee or create a transfer for a zero Family part", () => {
    app().jumpToPayday();
    const before = balance();
    const transfers = wallet().transfers.length;
    app().updatePart("family", 0);
    expect(app().approvePlan()).toBe(true);
    expect(wallet().planTransferId).toBeNull();
    expect(wallet().transfers).toHaveLength(transfers);
    expect(balance()).toBe(before);
  });

  it("leaves cash and investments untouched when there is no saved recipient", () => {
    app().jumpToPayday();
    app().updateWallet({ recipients: [] });
    const before = structuredClone(wallet());
    expect(app().approvePlan()).toBe(false);
    expect(wallet()).toEqual(before);
  });

  it("migrates Home to cash and Grow to investments without changing the existing wallet total", async () => {
    const source = structuredClone(wallet());
    const before = walletTotal(source);
    const { family, grow, bills, safety } = source.draft;
    const old = {
      ...source,
      managedBalance: undefined,
      planTransferId: undefined,
      cash: source.cash - 24319,
      pots: { ...source.pots, home: 24319, grow: source.managedBalance },
      draft: { bills, home: family, safety, grow },
      sendingHome: false,
    };
    sessionStorage.setItem(
      appSessionKey,
      JSON.stringify({
        version: 0,
        state: { wallets: { arjun: old, farah: old } },
      }),
    );
    await useAppStore.persist.rehydrate();
    expect(wallet().cash).toBe(source.cash);
    expect(wallet().managedBalance).toBe(source.managedBalance);
    expect(wallet().draft.family).toBe(family);
    expect(walletTotal(wallet())).toBe(before);
  });

  it.each([
    [1200000, false, "AED 12,000.00"],
    [18240, true, "+AED 182.40"],
    [-6759, true, "−AED 67.59"],
    [0, true, "AED 0.00"],
  ] as const)(
    "formats fils with two decimal places and the required sign",
    (value, signed, expected) => {
      expect(appMoney(value, "AED", signed).visible).toBe(expected);
      expect(appMoney(value, "AED", signed).accessible).toContain("UAE dirhams");
      expect(percentage(1.84)).toBe("+1.84%");
      expect(percentage(-2.1)).toBe("−2.10%");
    },
  );
});
