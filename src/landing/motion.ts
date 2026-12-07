import { useEffect, useRef, useState, type PointerEvent } from "react";

export const popSpring = { type: "spring", stiffness: 260, damping: 18 } as const;
export const wordInterval = 2_500;

export function useMedia(query: string) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const preference = matchMedia(query);
    const update = () => setMatches(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, [query]);
  return matches;
}

export function useLandingReducedMotion() {
  return useMedia("(prefers-reduced-motion: reduce)");
}

export function useVisible<T extends HTMLElement>(
  options: IntersectionObserverInit & { once?: boolean } = {},
) {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);
  const { rootMargin, threshold, once } = options;
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        setVisible(entry.isIntersecting);
        if (once && entry.isIntersecting) observer.disconnect();
      },
      { rootMargin: rootMargin ?? "0px", threshold: threshold ?? 0 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [rootMargin, threshold, once]);
  return [ref, visible] as const;
}

export function useDocumentVisible() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  return visible;
}

export function useActiveLoop(visible: boolean, reduced: boolean) {
  const documentVisible = useDocumentVisible();
  return visible && documentVisible && !reduced;
}

export function useHeroWord(running: boolean) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!running || tick >= 9) return;
    const timer = window.setTimeout(() => setTick(tick + 1), wordInterval);
    return () => window.clearTimeout(timer);
  }, [running, tick]);
  return tick % 3;
}

export function tilt(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches)
    return;
  const target = event.currentTarget;
  const rect = target.getBoundingClientRect();
  const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
  const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
  target.style.setProperty("--tilt-x", `${(0.5 - y) * 16}deg`);
  target.style.setProperty("--tilt-y", `${(x - 0.5) * 16}deg`);
  target.style.setProperty("--shine-x", `${x * 100}%`);
  target.style.setProperty("--shine-y", `${y * 100}%`);
}

export function resetTilt(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.removeProperty("--tilt-x");
  event.currentTarget.style.removeProperty("--tilt-y");
  event.currentTarget.style.removeProperty("--shine-x");
  event.currentTarget.style.removeProperty("--shine-y");
}
