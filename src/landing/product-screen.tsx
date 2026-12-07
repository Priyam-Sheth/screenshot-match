import type { LandingLocale } from "./copy";
import { PhoneFrame } from "./phone";
import { productPhoto } from "./product-photos";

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
    productPhoto(locale, screen, story) ??
    (fallback ? productPhoto(locale, fallback, story) : undefined);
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
