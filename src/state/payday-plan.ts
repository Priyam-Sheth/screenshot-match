import {
  currencyRates,
  planPartIds,
  potIds,
  type PlanParts,
  type Transaction,
} from "@/data/app-demo";
import { exampleFeeRates, scenarios, type Story } from "@/data/scenarios";
import { allocateBigPayments } from "@/lib/big-payments";
import { transferDates } from "@/lib/uae-dates";
import {
  addGoldHolding,
  goldGrams,
  goldShareOf,
  goldSpread,
  type GoldAllocation,
} from "@/lib/gold";
import type { Managed, Transfer, Wallet } from "./store";

export type Preapproval = {
  draft: PlanParts;
  amount: number;
  signedOn: string;
  goldAllocation?: GoldAllocation;
  portfolio?: Managed;
};
export const transferFee = 827;
export const planTransferFee = (draft: PlanParts) => (draft.family > 0 ? transferFee : 0);

export function paydayFees(portfolio: number, gold: number, sendsMoney: boolean) {
  const plan = exampleFeeRates.plan;
  const transfer = sendsMoney ? transferFee : 0;
  const spread = goldSpread(gold);
  const annualFund = Math.round(portfolio * exampleFeeRates.annualFund);
  return { plan, transfer, spread, annualFund, charged: plan + transfer + spread };
}

const planAllocations = (draft: PlanParts) =>
  planPartIds.reduce((total, part) => total + draft[part], 0);
export function planCost(draft: PlanParts, goldAllocation: GoldAllocation = 0) {
  const gold = goldShareOf(draft.grow, goldAllocation);
  return planAllocations(draft) + paydayFees(draft.grow - gold, gold, draft.family > 0).charged;
}

export function salaryFor(story: Story, wallet: Wallet) {
  return wallet.receivedSalary ?? wallet.expectedSalary ?? scenarios[story].salary;
}

export function planRemainder(story: Story, wallet: Wallet) {
  return salaryFor(story, wallet) - planAllocations(wallet.draft);
}

export function planWithinLimits(wallet: Wallet, draft: PlanParts, salary: number) {
  return (
    draft.grow <= wallet.limits.adviserAbove &&
    planAllocations(draft) <= salary &&
    (draft.family === 0 || Boolean(wallet.recipients[0]))
  );
}

export function fitPlanToSalary(draft: PlanParts, salary: number): PlanParts {
  const missing = Math.max(0, planAllocations(draft) - salary);
  return { ...draft, grow: Math.max(0, draft.grow - missing) };
}

export function applyPaydayPlan(
  story: Story,
  wallet: Wallet,
  day: string,
  draft: PlanParts,
  signedOn: string,
  goldAllocation = wallet.goldAllocation ?? 0,
  portfolio = wallet.profilePortfolio,
): Wallet | null {
  const cost = planCost(draft, goldAllocation);
  if (
    !wallet.salaryPosted ||
    wallet.approved ||
    wallet.cash < cost ||
    !planWithinLimits(wallet, draft, salaryFor(story, wallet))
  )
    return null;

  const big = allocateBigPayments(wallet.bigPayments, draft.bills);
  const pots = { ...wallet.pots };
  const history = [...wallet.history];
  const transfers = [...wallet.transfers];
  const entry = (
    id: string,
    title: string,
    amount: number,
    category: string,
    kind: Transaction["kind"],
  ): Transaction => ({
    id,
    title,
    amount,
    category,
    kind,
    date: day,
    time: "9:41 AM",
    descriptor: title.toUpperCase(),
    monogram: title.slice(0, 2).toUpperCase(),
    hue: 151,
  });
  for (const payment of big.payments) {
    const amount = big.funding[payment.id];
    if (amount)
      history.unshift({
        ...entry(`plan-pot-${payment.id}`, payment.name, amount, "Set aside", "Pots"),
        paymentPot: payment.id,
      });
  }
  for (const pot of potIds) {
    const amount = pot === "bills" ? big.remaining : draft[pot];
    pots[pot] += amount;
    if (amount)
      history.unshift({
        ...entry(`plan-pot-${pot}`, "December payday", amount, "Set aside", "Pots"),
        pot,
      });
  }
  const gold = goldShareOf(draft.grow, goldAllocation);
  const grow = draft.grow - gold;
  if (grow)
    history.unshift(entry("plan-grow", "Grow contribution", -grow, "Managed portfolio", "Orders"));
  if (gold)
    history.unshift({
      ...entry("plan-gold", "Gold from Grow", -(gold + goldSpread(gold)), "Buy order", "Orders"),
      goldGrams: goldGrams(gold),
      fee: goldSpread(gold),
    });
  const recipient = wallet.recipients[0];
  const sent = draft.family;
  let planTransferId: string | null = null;
  if (sent && recipient) {
    const id = `plan-family-${story}`;
    const rate = currencyRates[recipient.currency];
    const transfer: Transfer = {
      id,
      recipient,
      amount: sent,
      rate,
      received: Math.round(sent * rate),
      fee: transferFee,
      arrived: false,
      scheduled: false,
      monthly: false,
      arrivalDate: transferDates(day, false).arrival,
    };
    transfers.unshift(transfer);
    history.unshift({
      ...entry(id, recipient.name, -(sent + transferFee), "International transfer", "Transfers"),
      pending: true,
      rate,
      fee: transferFee,
    });
    planTransferId = id;
  }
  return {
    ...wallet,
    draft,
    ...(goldAllocation ? { appliedGoldAllocation: goldAllocation } : {}),
    history,
    pots,
    transfers,
    planTransferId,
    bigPayments: big.payments,
    cash: wallet.cash - cost,
    approved: true,
    approvedOn: signedOn,
    appliedOn: day,
    planHeld: false,
    skipped: false,
    managed: grow
      ? (portfolio ?? wallet.managed ?? { risk: "Balanced", halal: wallet.halal === "yes" })
      : wallet.managed,
    managedBalance: wallet.managedBalance + grow,
    holdings: gold ? addGoldHolding(wallet.holdings, gold) : wallet.holdings,
    recipients:
      recipient && sent
        ? wallet.recipients.map((item) =>
            item.id === recipient.id ? { ...item, last: sent } : item,
          )
        : wallet.recipients,
  };
}
