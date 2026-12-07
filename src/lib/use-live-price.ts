import { useEffect, useState } from "react";
import { livePrice, type PricePoint } from "./chart-series";

export function useLivePrice(base: PricePoint, active: boolean) {
  const [updates, setUpdates] = useState<{ base: PricePoint; prices: PricePoint[] }>();
  const prices = updates?.base === base ? updates.prices : undefined;
  useEffect(() => {
    if (!active) return;
    let timer: ReturnType<typeof setTimeout>;
    function schedule() {
      if (document.hidden) return;
      timer = setTimeout(
        () => {
          setUpdates((previous) => {
            const current = previous?.base === base ? previous.prices : [];
            return { base, prices: [...current.slice(-11), livePrice(current.at(-1) ?? base)] };
          });
          schedule();
        },
        4000 + Math.random() * 2000,
      );
    }
    function visibility() {
      clearTimeout(timer);
      schedule();
    }
    schedule();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [active, base]);
  return prices;
}
