import { describe, expect, it } from "vitest";
import { gregorianDate, hijriDate, nextWorkingDay, transferDates, uaeTime } from "@/lib/uae-dates";
import { localeFor } from "@/i18n/language";

describe("UAE calendar conventions", () => {
  it.each(["en", "ar"] as const)(
    "uses the Umm al-Qura calendar and Western digits in %s",
    (language) => {
      const expected = new Intl.DateTimeFormat(localeFor(language), {
        day: "numeric",
        month: "long",
        year: "numeric",
        calendar: "islamic-umalqura",
        timeZone: "Asia/Dubai",
        numberingSystem: "latn",
      }).format(new Date("2026-12-28T08:00:00Z"));
      expect(hijriDate("2026-12-28", language)).toBe(expected);
      expect(gregorianDate("2026-12-28", language)).toContain("2026");
      expect(uaeTime(14, 41, language)).toContain("2:41");
    },
  );

  it("keeps a transfer before the Friday cut-off on the same day", () => {
    expect(transferDates("2026-12-25", false, 16)).toEqual({
      send: "2026-12-25",
      arrival: "2026-12-25",
    });
  });

  it("moves weekend arrivals and scheduled transfers to Monday", () => {
    expect(transferDates("2026-12-25", false, 17).arrival).toBe("2026-12-28");
    expect(transferDates("2026-12-25", true).send).toBe("2026-12-28");
    expect(nextWorkingDay("2026-12-26")).toBe("2026-12-28");
    expect(nextWorkingDay("2026-12-27")).toBe("2026-12-28");
    expect(nextWorkingDay("2026-12-28")).toBe("2026-12-28");
  });
});
