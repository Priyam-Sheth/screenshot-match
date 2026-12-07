import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import type { LandingLocale } from "./copy";

const LaunchVisual = lazy(() => import("./launch-visual"));
const playedKey = "tr-uae-landing-launch-played";
const appPreferencesKey = "trade-republic-app-v2";

type Launch = { x: number; y: number; scale: number };
let playedInDocument = false;

function skipAnimation() {
  if (playedInDocument || matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  try {
    const saved = sessionStorage.getItem(appPreferencesKey);
    const reduced =
      saved && (JSON.parse(saved) as { state?: { reduceMotion?: boolean } }).state?.reduceMotion;
    return sessionStorage.getItem(playedKey) === "true" || reduced === true;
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
  const timer = useRef<number | null>(null);
  useEffect(() => {
    setReady(true);
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);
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
      .querySelector(".landing-phone-visual .landing-phone")
      ?.getBoundingClientRect();
    const centeredHeight = Math.min(innerHeight - 36, 670);
    const canGlide =
      frame && frame.top >= -frame.height / 2 && frame.bottom <= innerHeight + frame.height / 2;
    setLaunch({
      x: canGlide ? frame.left + frame.width / 2 - innerWidth / 2 : 0,
      y: canGlide ? frame.top + frame.height / 2 - innerHeight / 2 : 40,
      scale: canGlide ? frame.height / centeredHeight : 0.82,
    });
    const warm = document.createElement("link");
    warm.rel = "prefetch";
    warm.href = link.href;
    document.head.append(warm);
    timer.current = window.setTimeout(() => location.assign(link.href), 1_940);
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
          <Suspense fallback={null}>
            <LaunchVisual {...launch} />
          </Suspense>
        </div>
      )}
    </>
  );
}
