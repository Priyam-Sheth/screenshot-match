import type { LandingLocale } from "./copy";

function amountFormatter(locale: string, digits: 0 | 2) {
  return new Intl.NumberFormat(locale, {
    numberingSystem: "latn",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

const amounts = {
  en: [amountFormatter("en-AE", 0), amountFormatter("en-AE", 2)],
  ar: [amountFormatter("ar-AE", 0), amountFormatter("ar-AE", 2)],
} as const;

export function landingAmount(value: number, locale: LandingLocale, decimals = value % 100 !== 0) {
  return amounts[locale][decimals ? 1 : 0].format(value / 100);
}
