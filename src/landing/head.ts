import { landingCopy, type LandingLocale } from "./copy";

export function landingHead(locale: LandingLocale) {
  const { title, description } = landingCopy[locale];
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { name: "robots", content: "noindex, nofollow" }, // Flip at launch
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:locale", content: locale === "ar" ? "ar_AE" : "en_AE" },
    ],
  };
}
