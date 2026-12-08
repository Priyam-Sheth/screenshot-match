import { useEffect, useState, type RefObject } from "react";
import { livePrice, type PricePoint } from "./chart-series";

export function useLivePrice(
  base: PricePoint,
  active: boolean,
  viewportTarget?: RefObject<HTMLElement | null>,
) {
  const [updates, setUpdates] = useState<{ base: PricePoint; prices: PricePoint[] }>();
  const prices = updates?.base === base ? updates.prices : undefined;
  useEffect(() => {
    if (!active) return;
    const target = viewportTarget?.current;
    const observe = target && typeof IntersectionObserver === "function";
    let visible = !observe;
    let firstTick = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let idle: number | undefined;
    function stop() {
      clearTimeout(timer);
      if (idle !== undefined) window.cancelIdleCallback(idle);
      idle = undefined;
    }
    function tick() {
      idle = undefined;
      if (document.hidden || !visible) return;
      setUpdates((previous) => {
        const current = previous?.base === base ? previous.prices : [];
        return { base, prices: [...current.slice(-11), livePrice(current.at(-1) ?? base)] };
      });
      firstTick = false;
      schedule();
    }
    function schedule() {
      stop();
      if (document.hidden || !visible) return;
      timer = setTimeout(
        () => {
          if (typeof window.requestIdleCallback === "function") {
            idle = window.requestIdleCallback(tick, { timeout: 1000 });
          } else tick();
        },
        firstTick ? 7000 : 4000 + Math.random() * 2000,
      );
    }
    const observer = observe
      ? new IntersectionObserver(([entry]) => {
          visible = Boolean(entry?.isIntersecting);
          schedule();
        })
      : undefined;
    if (target) observer?.observe(target);
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      stop();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [active, base, viewportTarget]);
  return prices;
}
