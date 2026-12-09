import type { Transaction } from "@/data/app-demo";

export const spendingCategories = [
  "Groceries",
  "Dining",
  "Transport",
  "Shopping",
  "Utilities",
  "Entertainment",
  "Housing",
  "Other",
] as const;
type Category = (typeof spendingCategories)[number];
const colors = [
  "#191919",
  "#525962",
  "#77745e",
  "#8c978d",
  "#9b8b83",
  "#adb0aa",
  "#cfcfcf",
  "#e0e0e0",
];

export function monthlyCardSpending(history: readonly Transaction[], day: string) {
  const month = day.slice(0, 7);
  const totals = new Map<Category, number>();
  for (const item of history) {
    if (
      item.kind !== "Card" ||
      item.amount >= 0 ||
      item.pending ||
      !item.date.startsWith(month) ||
      item.date > day
    )
      continue;
    const category = spendingCategories.find((entry) => entry === item.category) ?? "Other";
    totals.set(category, (totals.get(category) ?? 0) - item.amount);
  }
  const rows = spendingCategories
    .flatMap((category, index) => {
      const amount = totals.get(category);
      return amount ? [{ category, amount, color: colors[index]! }] : [];
    })
    .sort((a, b) => b.amount - a.amount);
  return { rows, total: rows.reduce((sum, item) => sum + item.amount, 0) };
}
