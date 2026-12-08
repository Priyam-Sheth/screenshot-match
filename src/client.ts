const publicLanding = document.getElementById("public-landing");

if (publicLanding) {
  const locale = document.documentElement.lang === "ar" ? "ar" : "en";
  void import("./landing/client").then(({ hydrateLanding }) =>
    hydrateLanding(publicLanding, locale),
  );
} else {
  void import("./app-client").then(({ hydrateApp }) => hydrateApp());
}
