import type { LandingLocale } from "./copy";

const v3 = import.meta.glob<string>("../assets/landing/screens/v3/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

export type ProductCapture = "home" | "preview" | "payday" | "rent" | "invest" | "gold";

export function productCapture(locale: LandingLocale, state: ProductCapture) {
  return v3[`../assets/landing/screens/v3/${locale}-${state}.webp`];
}
