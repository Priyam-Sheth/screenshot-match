export function pageHead(title: string, description: string) {
  const fullTitle =
    title === "Trade Republic UAE"
      ? "Trade Republic UAE · Payday plan (prototype)"
      : `${title} · Trade Republic UAE · Payday plan (prototype)`;
  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
