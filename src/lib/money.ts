import type { Fils } from "@/data/scenarios";
export function formatMoney(amount: Fils, options: { signed?: boolean } = {}) {
  if (!Number.isSafeInteger(amount)) throw new RangeError("Money must be a whole number of fils.");
  const value = new Intl.NumberFormat("en-AE", {
    minimumFractionDigits: Math.abs(amount) % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount) / 100);
  const sign = amount < 0 ? "−" : options.signed && amount > 0 ? "+" : "";
  return {
    visible: `${sign}AED ${value}`,
    accessible: `${amount < 0 ? "Minus " : options.signed && amount > 0 ? "Plus " : ""}${value} UAE dirhams`,
  };
}
