import { demoDates } from "@/data/demo-month";
import { scenarios, type Story } from "@/data/scenarios";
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

export function salaryWasLower(story: Story, wallet: Wallet) {
  const expected = wallet.expectedSalary ?? scenarios[story].salary;
  return wallet.receivedSalary !== undefined && wallet.receivedSalary < expected;
}
