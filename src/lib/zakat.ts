import { goldNisab, goldPrice } from "./gold";

export type ZakatPot = { amount: number; due: string };

export function estimateZakat(included: number[], debts: number, price = goldPrice) {
  const nisab = goldNisab(price);
  const eligible = Math.max(0, included.reduce((sum, amount) => sum + amount, 0) - debts);
  const above = eligible >= nisab;
  return { eligible, nisab, above, amount: above ? Math.round(eligible / 40) : 0 };
}
