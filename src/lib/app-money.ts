import { demoStart } from "@/data/app-demo";

export type Currency = "AED" | "USD" | "INR" | "PKR";
const names: Record<Currency, string> = {
  AED: "UAE dirhams",
  USD: "US dollars",
  INR: "Indian rupees",
  PKR: "Pakistani rupees",
};
const symbols: Record<Currency, string> = { AED: "AED", USD: "USD", INR: "₹", PKR: "PKR" };
export const precision = { minimumFractionDigits: 2, maximumFractionDigits: 2 };
const decimal = new Intl.NumberFormat("en-AE", precision);
export function appMoney(value: number, currency: Currency = "AED", signed = false) {
  const sign = value < 0 ? "−" : value > 0 && signed ? "+" : "";
  const amount = decimal.format(Math.abs(value) / 100);
  return {
    visible: `${sign}${symbols[currency]} ${amount}`,
    accessible: `${sign === "−" ? "Minus " : sign ? "Plus " : ""}${amount} ${names[currency]}`,
  };
}
export function percentage(value: number) {
  return `${value < 0 ? "−" : "+"}${decimal.format(Math.abs(value))}%`;
}
export function dateLabel(date: string, now = demoStart) {
  const value = new Date(`${date}T12:00:00Z`);
  const days = (Date.parse(now) - Date.parse(date)) / 86400000;
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  })
    .format(value)
    .replace(",", "");
}
