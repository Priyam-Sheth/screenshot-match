import { createContext, useContext } from "react";

export type AppLanguage = "en" | "ar";
export const LanguageContext = createContext<AppLanguage>("en");
export const useLanguage = () => useContext(LanguageContext);
export const localeFor = (language: AppLanguage) => (language === "ar" ? "ar-AE" : "en-AE");
