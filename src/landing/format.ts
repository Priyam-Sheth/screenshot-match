import type { LandingLocale } from "./copy";

export function landingAmount(value: number, locale: LandingLocale, decimals = value % 100 !== 0) {
  const digits = decimals ? 2 : 0;
  return new Intl.NumberFormat(locale === "ar" ? "ar-AE" : "en-AE", {
    numberingSystem: "latn",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value / 100);
}
