import { createContext, useContext, type ReactNode } from "react";

export type AppLanguage = "en" | "ar";
export const LanguageContext = createContext<AppLanguage>("en");
export const useLanguage = () => useContext(LanguageContext);
export const localeFor = (language: AppLanguage) => (language === "ar" ? "ar-AE" : "en-AE");

export type Translate = (
  message: string,
  values?: Readonly<Record<string, string | number>>,
) => string;

export function makeTranslator(messages: Readonly<Record<string, string>> = {}): Translate {
  return (message, values) => {
    const text = Object.hasOwn(messages, message) ? (messages[message] ?? message) : message;
    return values
      ? text.replace(/\{(\w+)\}/g, (token, key: string) => String(values[key] ?? token))
      : text;
  };
}

export const english = makeTranslator();
export const CopyContext = createContext<Translate>(english);
export const useCopy = () => useContext(CopyContext);
export const translateText = (t: Translate, node: ReactNode) =>
  typeof node === "string" ? t(node) : node;
