import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import type { LandingLocale } from "./copy";
import { readReducedMotion } from "./motion";
import LaunchVisual from "./launch-visual";

const playedKey = "tr-uae-landing-launch-played";

type Launch = { x: number; y: number; scale: number; href: string };
let playedInDocument = false;

function skipAnimation() {
  if (playedInDocument || matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  try {
    return sessionStorage.getItem(playedKey) === "true" || readReducedMotion();
  } catch {
    return false;
  }
}

export function LaunchExperience({
  locale,
  children,
}: {
  locale: LandingLocale;
  children: ReactNode;
}) {
  const [launch, setLaunch] = useState<Launch | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) setLaunch(null);
    };
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);
  useEffect(() => {
    if (!launch) return;
    const timer = window.setTimeout(() => location.assign(launch.href), 1_940);
    return () => window.clearTimeout(timer);
  }, [launch]);
  function start(event: MouseEvent<HTMLDivElement>) {
    if (
      !(event.target instanceof Element) ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey
    )
      return;
    const link = event.target.closest<HTMLAnchorElement>("a[data-app-launch]");
    if (!link || link.origin !== location.origin) return;
    if (launch) {
      event.preventDefault();
      return;
    }
    if (skipAnimation()) return;
    event.preventDefault();
    playedInDocument = true;
    try {
      sessionStorage.setItem(playedKey, "true");
    } catch {
      /* use the current document */
    }
    const frame = event.currentTarget
      .querySelector(".landing-hero-capture")
      ?.getBoundingClientRect();
    const centeredHeight = Math.min(innerHeight - 36, 670);
    const canGlide =
      frame && frame.top >= -frame.height / 2 && frame.bottom <= innerHeight + frame.height / 2;
    setLaunch({
      x: canGlide ? frame.left + frame.width / 2 - innerWidth / 2 : 0,
      y: canGlide ? frame.top + frame.height / 2 - innerHeight / 2 : 40,
      scale: canGlide ? frame.height / centeredHeight : 0.82,
      href: link.href,
    });
    const warm = document.createElement("link");
    warm.rel = "prefetch";
    warm.href = link.href;
    document.head.append(warm);
  }
  return (
    <>
      <div
        className="landing-page"
        data-ready={ready}
        data-launching={Boolean(launch)}
        inert={Boolean(launch)}
        onClickCapture={start}
      >
        {children}
      </div>
      {launch && (
        <div className="landing-launch-status" role="status">
          <span className="sr-only">
            {locale === "en" ? "Opening the app" : "جارٍ فتح التطبيق"}
          </span>
          <LaunchVisual {...launch} />
        </div>
      )}
    </>
  );
}
