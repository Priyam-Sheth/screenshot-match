export type PercentLanguage = "en" | "ar";

const signed = new Intl.NumberFormat("en-AE", {
  style: "percent",
  signDisplay: "always",
  numberingSystem: "latn",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const unsigned = new Intl.NumberFormat("en-AE", {
  style: "percent",
  signDisplay: "never",
  numberingSystem: "latn",
  maximumFractionDigits: 2,
});

export const percentOf = (amount: number, base: number) => (base > 0 ? (amount / base) * 100 : 0);

export function quotedFxMargin(amount: number, quote: number, reference: number) {
  return reference > 0 ? Math.round(amount * Math.max(0, (reference - quote) / reference)) : 0;
}

export function rateText(value: number) {
  if (value > 0 && value < 0.01) return "<0.01%";
  return unsigned.format(value / 100);
}

export function signedPercent(value: number) {
  return signed.format(value / 100).replace("-", "−");
}

export function returnPercent(amount: number, invested: number) {
  return invested >= 5_000 ? percentOf(amount, invested) : undefined;
}

export function spokenPercent(value: number, period: string, language: PercentLanguage) {
  const magnitude = signed
    .formatToParts(Math.abs(value) / 100)
    .filter(({ type }) => type !== "plusSign" && type !== "percentSign")
    .map(({ value: part }) => part)
    .join("");
  if (language === "ar")
    return `${value < 0 ? "انخفاض" : value > 0 ? "ارتفاع" : "بلا تغيّر"} ${magnitude} بالمئة · ${period}`;
  return `${value < 0 ? "down" : value > 0 ? "up" : "unchanged at"} ${magnitude} percent over ${period}`;
}

/** Allocate tenths in ledger order, breaking remainder ties by the displayed order. */
export function salaryShares(amounts: readonly number[], salary: number) {
  if (salary <= 0) return amounts.map(() => 0);
  const quotas = amounts.map((amount) => (amount / salary) * 1_000);
  if (
    amounts.some((amount) => amount < 0) ||
    amounts.reduce((sum, amount) => sum + amount, 0) !== salary
  ) {
    return quotas.map((quota) => Math.round(quota) / 10);
  }
  const units = quotas.map(Math.floor);
  const missing = 1_000 - units.reduce((sum, unit) => sum + unit, 0);
  const remainders = quotas
    .map((quota, index) => ({ index, fraction: quota - units[index]! }))
    .sort((a, b) => b.fraction - a.fraction || a.index - b.index);
  for (const { index } of remainders.slice(0, missing)) units[index] = units[index]! + 1;
  return units.map((unit) => unit / 10);
}
