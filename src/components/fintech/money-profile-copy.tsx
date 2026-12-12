import type { ReactNode } from "react";
import { CopyContext, makeTranslator, useCopy, useLanguage } from "@/i18n/language";
import { moneyProfileAr } from "@/i18n/money-profile-ar";

const arabicProfile = makeTranslator(moneyProfileAr);

export function MoneyProfileCopy({ children }: { children: ReactNode }) {
  const language = useLanguage();
  const t = useCopy();
  if (language === "en") return children;
  return (
    <CopyContext.Provider
      value={(message, values) =>
        Object.hasOwn(moneyProfileAr, message) ? arabicProfile(message, values) : t(message, values)
      }
    >
      {children}
    </CopyContext.Provider>
  );
}
