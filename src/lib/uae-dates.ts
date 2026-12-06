import { localeFor, type AppLanguage } from "@/i18n/language";

const dubai = "Asia/Dubai";
const dateFromDay = (day: string) => new Date(`${day}T08:00:00Z`);

export function gregorianDate(
  day: string,
  language: AppLanguage,
  options: Intl.DateTimeFormatOptions = {},
) {
  return new Intl.DateTimeFormat(localeFor(language), {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...options,
    calendar: "gregory",
    timeZone: dubai,
    numberingSystem: "latn",
  }).format(dateFromDay(day));
}

export function hijriDate(day: string, language: AppLanguage) {
  const options = {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: dubai,
    numberingSystem: "latn",
  } as const;
  const formatter = new Intl.DateTimeFormat(localeFor(language), {
    ...options,
    calendar: "islamic-umalqura",
  });
  if (formatter.resolvedOptions().calendar !== "islamic-umalqura") return "";
  return formatter.format(dateFromDay(day));
}

export function shiftDay(day: string, amount: number) {
  const date = dateFromDay(day);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

export function nextWorkingDay(day: string) {
  let date = day;
  while ([0, 6].includes(dateFromDay(date).getUTCDay())) date = shiftDay(date, 1);
  return date;
}

export function transferDates(day: string, scheduled: boolean, localHour = 14) {
  const send = nextWorkingDay(scheduled ? shiftDay(day, 1) : day);
  const passedCutoff = !scheduled && send === day && localHour >= 17;
  return {
    send,
    arrival: passedCutoff ? nextWorkingDay(shiftDay(send, 1)) : send,
  };
}

export function uaeTime(hour: number, minute: number, language: AppLanguage) {
  return new Intl.DateTimeFormat(localeFor(language), {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: dubai,
    numberingSystem: "latn",
  }).format(new Date(Date.UTC(2026, 11, 25, hour - 4, minute)));
}
