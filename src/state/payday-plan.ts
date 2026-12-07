import {
  currencyRates,
  planPartIds,
  potIds,
  type PlanParts,
  type Transaction,
} from "@/data/app-demo";
import { scenarios, type Story } from "@/data/scenarios";
import { allocateBigPayments } from "@/lib/big-payments";
import { transferDates } from "@/lib/uae-dates";
import type { Transfer, Wallet } from "./store";

export type Preapproval = { draft: PlanParts; amount: number; signedOn: string };
export const transferFee = 827;
export const planTransferFee = (draft: PlanParts) => (draft.family > 0 ? transferFee : 0);
const planAllocations = (draft: PlanParts) =>
  planPartIds.reduce((total, part) => total + draft[part], 0);
export const planCost = (draft: PlanParts) => planAllocations(draft) + planTransferFee(draft);

export function salaryFor(story: Story, wallet: Wallet) {
  return wallet.receivedSalary ?? scenarios[story].salary;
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
): Wallet | null {
  const cost = planCost(draft);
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
  const grow = draft.grow;
  if (grow)
    history.unshift(entry("plan-grow", "Grow contribution", -grow, "Managed portfolio", "Orders"));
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
    managed: wallet.managed ?? (grow ? { risk: "Balanced", halal: wallet.halal === "yes" } : null),
    managedBalance: wallet.managedBalance + grow,
    recipients:
      recipient && sent
        ? wallet.recipients.map((item) =>
            item.id === recipient.id ? { ...item, last: sent } : item,
          )
        : wallet.recipients,
  };
}
