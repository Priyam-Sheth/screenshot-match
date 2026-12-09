import { beforeEach, expect, it } from "vitest";
import { assetByTicker, initialPlan } from "@/data/app-demo";
import { demoDates } from "@/data/demo-month";
import { goldSpread } from "@/lib/gold";
import { paydayFees, planCost } from "@/state/payday-plan";
import { orderQuote, useAppStore } from "@/state/store";

const app = () => useAppStore.getState();
const wallet = () => app().wallets[app().story];

beforeEach(() => app().reset());

it.each([
  [100_000, 0, true, 827, 200],
  [75_000, 25_000, true, 952, 150],
  [50_000, 50_000, false, 250, 100],
  [0, 0, false, 0, 0],
] as const)(
  "adds only charged Payday fees for %s portfolio and %s gold",
  (portfolio, gold, sendsMoney, charged, annualFund) => {
    const fees = paydayFees(portfolio, gold, sendsMoney);
    expect(fees.charged).toBe(fees.plan + fees.transfer + fees.spread);
    expect(fees).toMatchObject({ charged, annualFund });
  },
);

it("reconciles the approved Payday receipt with the cash debit", () => {
  app().setStory("farah");
  app().setGoldAllocation(25);
  app().setDemoDate(demoDates.payday);
  const opening = wallet().cash;
  expect(app().approvePlan()).toBe(true);
  const draft = initialPlan("farah");
  expect(opening - wallet().cash).toBe(planCost(draft, 25));
  expect(
    opening - wallet().cash - Object.values(draft).reduce((sum, amount) => sum + amount, 0),
  ).toBe(952);
});

it.each(["buy", "sell"] as const)(
  "adds execution and conversion fees to the %s receipt in the proper direction",
  (side) => {
    const quote = orderQuote(assetByTicker("ISAC")!, side, 100_000, "AED");
    const fees = quote.execution + quote.conversion;
    expect(quote.total).toBe(quote.value + (side === "buy" ? fees : -fees));
    expect(quote.yearly).toBeGreaterThan(0);
  },
);

it("reconciles a transfer principal and fee with the cash debit and receipt", () => {
  const opening = wallet().cash;
  const transfer = app().send(wallet().recipients[0]!, 51_234, 23.45, false, false);
  expect(transfer).not.toBeNull();
  expect(transfer?.received).toBe(Math.round(51_234 * 23.45));
  expect(opening - wallet().cash).toBe(51_234 + transfer!.fee);
  expect(wallet().history[0]?.amount).toBe(-(51_234 + transfer!.fee));
});

it("reconciles the gold principal and spread with the cash debit and receipt", () => {
  const opening = wallet().cash;
  expect(app().buyGold(50_000)).toBe(true);
  expect(opening - wallet().cash).toBe(50_000 + goldSpread(50_000));
  expect(wallet().history[0]?.fee).toBe(goldSpread(50_000));
});
