import type { Transaction } from "@/data/app-demo";
import { demoDates } from "@/data/demo-month";
import { shiftDay } from "@/lib/uae-dates";

const cycleDays = 31;
const daysFrom = (start: string, end: string) => (Date.parse(end) - Date.parse(start)) / 86_400_000;

export function spendingPace(spent: number, budget: number, day: string) {
  const elapsed = Math.max(0, Math.min(cycleDays, daysFrom(demoDates.payday, day) + 1));
  const remaining = cycleDays - elapsed;
  const even = (budget * elapsed) / cycleDays;
  const status = spent > budget ? "over" : spent > even + budget * 0.05 ? "ahead" : "on-track";
  return {
    elapsed,
    remaining,
    even,
    status,
    visible: elapsed >= 10 && elapsed <= 20,
    daily: remaining > 0 ? Math.floor(Math.max(0, budget - spent) / remaining) : 0,
    over: Math.max(0, spent - budget),
  } as const;
}

function cardSpending(history: Transaction[], from: string, to: string) {
  return history.filter(
    (tx) => tx.kind === "Card" && tx.amount < 0 && tx.date >= from && tx.date <= to,
  );
}

export function spendToDate(history: Transaction[], day: string) {
  return cardSpending(history, demoDates.payday, day).reduce((sum, tx) => sum - tx.amount, 0);
}

export function spendCategories(history: Transaction[], day: string) {
  const prevStart = "2026-11-28";
  const prevEnd = shiftDay(prevStart, daysFrom(demoDates.payday, day));
  const categories = new Map<
    string,
    { name: string; current: number; previous: number; merchant: Transaction }
  >();
  const add = (tx: Transaction, period: "current" | "previous") => {
    const category = categories.get(tx.category) ?? {
      name: tx.category,
      current: 0,
      previous: 0,
      merchant: tx,
    };
    category[period] -= tx.amount;
    if (period === "current" && tx.amount < category.merchant.amount) category.merchant = tx;
    categories.set(tx.category, category);
  };
  cardSpending(history, demoDates.payday, day).forEach((tx) => add(tx, "current"));
  cardSpending(history, prevStart, prevEnd).forEach((tx) => add(tx, "previous"));
  return [...categories.values()].sort((a, b) => b.current - a.current || b.previous - a.previous);
}
