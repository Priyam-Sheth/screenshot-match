const publicLanding = document.getElementById("public-landing");

if (publicLanding) {
  const locale = document.documentElement.lang === "ar" ? "ar" : "en";
  void import("./landing/client").then(({ hydrateLanding }) =>
    hydrateLanding(publicLanding, locale),
  );
} else {
  if (document.documentElement.hasAttribute("data-app-arabic-startup")) {
    void import("./i18n/arabic-resources")
      .then(({ loadArabic }) => loadArabic())
      .catch(() => undefined);
  }
  void import("./app-client").then(({ hydrateApp }) => hydrateApp());
}
