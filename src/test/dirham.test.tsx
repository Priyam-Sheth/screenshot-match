import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AmountText } from "@/components/ui/app-kit";
import { LanguageContext } from "@/i18n/language";
import { appMoney } from "@/lib/app-money";

describe("the UAE dirham sign", () => {
  it.each(["en", "ar"] as const)(
    "formats western digits and an accessible name in %s",
    (language) => {
      const formatted = appMoney(-2_341_862, "AED", true, language);
      expect(formatted.amount).toBe("23,418.62");
      const { container } = render(
        <LanguageContext.Provider value={language}>
          <div dir={language === "ar" ? "rtl" : "ltr"}>
            <AmountText value={-2_341_862} signed />
          </div>
        </LanguageContext.Provider>,
      );
      const unit = container.querySelector("bdi");
      expect(unit).toHaveAttribute("dir", "ltr");
      expect(unit?.textContent).toBe("−\u200923,418.62");
      expect(unit?.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
      expect(unit?.querySelector("path")?.getAttribute("d")).toMatch(/^m88/);
      expect(container.querySelector(".sr-only")?.textContent).toBe(
        language === "ar" ? "سالب 23,418.62 درهم إماراتي" : "Minus 23,418.62 UAE dirhams",
      );
    },
  );
});
