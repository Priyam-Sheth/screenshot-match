import { demoDates } from "@/data/demo-month";
import type { Wallet } from "@/state/store";
import type { AppLanguage } from "@/i18n/language";
import { gregorianDate } from "./uae-dates";

export function paydayDateLabel(language: AppLanguage) {
  return gregorianDate(demoDates.payday, language, { weekday: "short", year: undefined }).replace(
    ",",
    "",
  );
}

export function daysUntilPayday(day: string) {
  return Math.max(0, Math.round((Date.parse(demoDates.payday) - Date.parse(day)) / 86_400_000));
}

export function salaryWasLower(wallet: Wallet) {
  return (
    wallet.expectedSalary !== undefined &&
    wallet.receivedSalary !== undefined &&
    wallet.receivedSalary < wallet.expectedSalary
  );
}
