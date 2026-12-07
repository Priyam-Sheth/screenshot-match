import type { LandingLocale } from "./copy";
import { PhoneFrame } from "./phone";

const screens = import.meta.glob<string>("../assets/landing/screens/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

export function prefetchProductScreens(locale: LandingLocale, names: readonly string[]) {
  for (const name of names) {
    const url = screens[`../assets/landing/screens/arjun-${locale}-${name}.webp`];
    if (url) new Image().src = url;
  }
}

export function ProductScreen({
  locale,
  screen,
  story = "arjun",
  description,
  fallback,
}: {
  locale: LandingLocale;
  screen: string;
  story?: "arjun" | "farah";
  description: string;
  fallback?: string;
}) {
  const image =
    screens[`../assets/landing/screens/${story}-${locale}-${screen}.webp`] ??
    (fallback
      ? screens[`../assets/landing/screens/${story}-${locale}-${fallback}.webp`]
      : undefined);
  if (!image) return null;
  return (
    <PhoneFrame>
      <img
        className="landing-screen-image"
        src={image}
        alt={description}
        width={390}
        height={844}
        loading="lazy"
        decoding="async"
      />
    </PhoneFrame>
  );
}
