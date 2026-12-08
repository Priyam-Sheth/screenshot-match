import { startTransition } from "react";
import { hydrateRoot } from "react-dom/client";
import { Landing } from "./landing";
import type { LandingLocale } from "./copy";

export function hydrateLanding(container: HTMLElement, locale: LandingLocale) {
  startTransition(() => {
    hydrateRoot(container, <Landing locale={locale} />);
  });
}
