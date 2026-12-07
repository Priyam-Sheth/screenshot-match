import type { LandingLocale } from "./copy";

const screens = import.meta.glob<string>("../assets/landing/screens/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

export function productPhoto(locale: LandingLocale, screen: string, story = "arjun") {
  return screens[`../assets/landing/screens/${story}-${locale}-${screen}.webp`];
}

const v3 = import.meta.glob<string>("../assets/landing/screens/v3/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

export type ProductCapture = "home" | "preview" | "payday" | "rent" | "invest" | "gold";

export function productCapture(locale: LandingLocale, state: ProductCapture) {
  return v3[`../assets/landing/screens/v3/${locale}-${state}.webp`];
}
