import type { LandingLocale } from "./copy";

const screens = import.meta.glob<string>("../assets/landing/screens/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

export function productPhoto(locale: LandingLocale, screen: string, story = "arjun") {
  return screens[`../assets/landing/screens/${story}-${locale}-${screen}.webp`];
}
