import { landingCopy, type LandingLocale } from "./copy";
import { faqCopy } from "./faq-copy";
import arabicDisplayFont from "@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-700-normal.woff2?url";
import arabicBodyFont from "@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-400-normal.woff2?url";
import interDisplayFont from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url";

// Supply the public deployment origin for absolute URLs in pre-rendered metadata.
const publicOrigin =
  (import.meta.env["VITE_PUBLIC_ORIGIN"] as string | undefined)?.replace(/\/$/, "") ?? "";
const localSeoAudit =
  import.meta.env.MODE === "landing-seo-audit" && /^http:\/\/127\.0\.0\.1:\d+$/.test(publicOrigin);
const url = (path: string) => publicOrigin + path;

export function landingHead(locale: LandingLocale) {
  const { title, description } = landingCopy[locale];
  const canonical = url(locale === "en" ? "/" : "/ar");
  const share = url(`/share/payday-${locale}.png`);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "Trade Republic UAE prototype",
        url: canonical,
        inLanguage: locale,
      },
      {
        "@type": "FAQPage",
        mainEntity: faqCopy[locale].map(([name, text]) => ({
          "@type": "Question",
          name,
          acceptedAnswer: { "@type": "Answer", text },
        })),
      },
    ],
  };
  return {
    meta: [
      { title },
      { name: "description", content: description },
      // Flip at launch. The dedicated loopback audit build omits this directive.
      ...(localSeoAudit ? [] : [{ name: "robots", content: "noindex, nofollow" }]),
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:locale", content: locale === "ar" ? "ar_AE" : "en_AE" },
      { property: "og:locale:alternate", content: locale === "ar" ? "en_AE" : "ar_AE" },
      { property: "og:url", content: canonical },
      { property: "og:image", content: share },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: title },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: share },
      { name: "twitter:image:alt", content: title },
    ],
    links: [
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: locale === "ar" ? arabicDisplayFont : interDisplayFont,
        crossOrigin: "anonymous" as const,
      },
      ...(locale === "ar"
        ? [
            {
              rel: "preload",
              as: "font",
              type: "font/woff2",
              href: arabicBodyFont,
              crossOrigin: "anonymous" as const,
            },
          ]
        : []),
      { rel: "canonical", href: canonical },
      { rel: "alternate", hrefLang: "en-AE", href: url("/") },
      { rel: "alternate", hrefLang: "ar-AE", href: url("/ar") },
      { rel: "alternate", hrefLang: "x-default", href: url("/") },
    ],
    scripts: [
      { type: "application/ld+json", children: JSON.stringify(schema).replace(/</g, "\\u003c") },
    ],
  };
}
