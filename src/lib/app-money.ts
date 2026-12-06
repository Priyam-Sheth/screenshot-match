import { demoStart } from "@/data/app-demo";
import { localeFor, type AppLanguage } from "@/i18n/language";

export type Currency = "AED" | "USD" | "INR" | "PKR";
const names: Record<Currency, string> = {
  AED: "UAE dirhams",
  USD: "US dollars",
  INR: "Indian rupees",
  PKR: "Pakistani rupees",
};
const symbols: Record<Currency, string> = { AED: "AED", USD: "USD", INR: "₹", PKR: "PKR" };
const arabicNames: Record<Currency, string> = {
  AED: "درهم إماراتي",
  USD: "دولار أمريكي",
  INR: "روبية هندية",
  PKR: "روبية باكستانية",
};
export const precision = { minimumFractionDigits: 2, maximumFractionDigits: 2 };
const decimal = new Intl.NumberFormat("en-AE", precision);
const arabicDecimal = new Intl.NumberFormat("ar-AE", { ...precision, numberingSystem: "latn" });
export function appMoney(
  value: number,
  currency: Currency = "AED",
  signed = false,
  language: AppLanguage = "en",
  compact = false,
) {
  const sign = value < 0 ? "−" : value > 0 && signed ? "+" : "";
  const formatter =
    compact && value % 100 === 0
      ? new Intl.NumberFormat(localeFor(language), { numberingSystem: "latn" })
      : language === "ar"
        ? arabicDecimal
        : decimal;
  const amount = formatter.format(Math.abs(value) / 100);
  const prefix =
    language === "ar"
      ? sign === "−"
        ? "سالب "
        : sign
          ? "موجب "
          : ""
      : sign === "−"
        ? "Minus "
        : sign
          ? "Plus "
          : "";
  return {
    visible: `${sign}${symbols[currency]} ${amount}`,
    sign,
    amount,
    accessible: `${prefix}${amount} ${(language === "ar" ? arabicNames : names)[currency]}`,
  };
}
export function percentage(value: number) {
  return `${value < 0 ? "−" : "+"}${decimal.format(Math.abs(value))}%`;
}
export function dateLabel(date: string, now = demoStart, language: AppLanguage = "en") {
  const value = new Date(`${date}T12:00:00Z`);
  const days = (Date.parse(now) - Date.parse(date)) / 86400000;
  if (days === 0) return language === "ar" ? "اليوم" : "Today";
  if (days === 1) return language === "ar" ? "أمس" : "Yesterday";
  return new Intl.DateTimeFormat(language === "ar" ? localeFor(language) : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
    calendar: "gregory",
    numberingSystem: "latn",
  })
    .format(value)
    .replace(",", "");
}
