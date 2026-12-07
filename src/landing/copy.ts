export type LandingLocale = "en" | "ar";

export const sectionIds = [
  "landing-hero",
  "your-month",
  "how-it-works",
  "made-for-the-uae",
  "invest-and-spend",
  "fees",
  "faq",
] as const;

export const navigation = [
  ["how-it-works", "How it works", "كيف يعمل التطبيق"],
  ["made-for-the-uae", "Made for the UAE", "صُمّم للإمارات"],
  ["fees", "Fees", "الرسوم"],
  ["faq", "FAQ", "أسئلة شائعة"],
] as const;

export const landingCopy = {
  en: {
    home: "Trade Republic home",
    main: "Main navigation",
    skip: "Skip to content",
    open: "Open the app",
    login: "Log in",
    menu: "Menu",
    close: "Close",
    risk: "Investing involves risk. You may get back less than you invest. Every fee is shown in dirhams before you pay.",
    risks: "Risks and costs",
    eyebrow: "Made for the UAE",
    headline: ["One payday.", "One approval.", "Your month,"],
    words: ["sorted", "planned", "covered"],
    lead: "Your salary lands. We plan rent, family, savings and investing. You approve once.",
    see: "See how it works",
    trust: ["Sign up with UAE PASS", "Every fee in dirhams", "Nothing moves without you"],
    pass: "Your national digital ID",
    prototype:
      "Prototype by EMLV Group 6 with demo data. Not an offer of financial services. Not affiliated with Trade Republic Bank GmbH.",
    title: "Trade Republic UAE · One payday. One approval.",
    description:
      "Your salary lands. See a plan for rent, family, savings and investing. Check every fee in dirhams. Approve once. Try the UAE prototype.",
  },
  ar: {
    home: "الصفحة الرئيسية لتريد ريبابليك",
    main: "التنقّل الرئيسي",
    skip: "انتقل إلى المحتوى",
    open: "افتح التطبيق",
    login: "سجّل الدخول",
    menu: "القائمة",
    close: "إغلاق",
    risk: "ينطوي الاستثمار على مخاطر. قد تستردّ أقل مما استثمرت. ترى كل رسومك بالدرهم قبل الدفع.",
    risks: "المخاطر والتكاليف",
    eyebrow: "صُمّم للإمارات",
    headline: ["يوم راتب واحد.", "موافقة واحدة.", "شهرك"],
    words: ["مرتّب", "مخطّط", "مغطّى"],
    lead: "يصل راتبك. نخطّط للإيجار والعائلة والادخار والاستثمار. توافق مرة واحدة.",
    see: "اعرف كيف يعمل التطبيق",
    trust: ["سجّل بالهوية الرقمية", "كل الرسوم بالدرهم", "لا يتحرّك مالك دون موافقتك"],
    pass: "هويتك الوطنية الرقمية",
    prototype:
      "نموذج تجريبي من المجموعة 6 في EMLV ببيانات توضيحية. ليس عرضًا لخدمات مالية. لا يتبع Trade Republic Bank GmbH.",
    title: "تريد ريبابليك الإمارات · يوم راتب واحد. موافقة واحدة.",
    description:
      "يصل راتبك. شاهد خطتك للإيجار والعائلة والادخار والاستثمار. راجع كل رسم بالدرهم. وافق مرة واحدة. جرّب النموذج الإماراتي.",
  },
} as const;
