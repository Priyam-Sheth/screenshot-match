import type { Holding } from "@/state/store";

export const goldTicker = "XAU";
export const goldPrice = 44_800;
export const goldMinimum = 1_000;
export const goldAllocationOptions = [0, 10, 25, 50] as const;
export type GoldAllocation = (typeof goldAllocationOptions)[number];
const microgramsPerGram = 1_000_000;

export const goldGrams = (amount: number) =>
  Math.round((amount * microgramsPerGram) / goldPrice) / microgramsPerGram;
export const goldAmount = (grams: number) => Math.round(grams * goldPrice);
export const gramLabel = (grams: number) => grams.toFixed(4);
export const goldSpread = (amount: number) => Math.round(amount / 200);
export const goldNisab = (price = goldPrice) => 85 * price;
export const karatPrice = (karat: number, price = goldPrice) => Math.round((karat * price) / 24);
export const goldShareOf = (grow: number, percent: GoldAllocation = 0) =>
  Math.round((grow * percent) / 100);

export function addGoldHolding(holdings: Holding[], amount: number) {
  const gold = holdings.find((item) => item.ticker === goldTicker);
  const units = goldGrams(amount);
  const cost = amount + goldSpread(amount);
  if (!gold) return [...holdings, { ticker: goldTicker, units, cost }];
  return holdings.map((item) =>
    item.ticker === goldTicker
      ? {
          ...item,
          units: Math.round((item.units + units) * microgramsPerGram) / microgramsPerGram,
          cost: item.cost + cost,
        }
      : item,
  );
}
