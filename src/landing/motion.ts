import { useEffect, useRef, useState, type PointerEvent } from "react";
import { spring } from "framer-motion";

export const popSpring = { type: "spring", stiffness: 260, damping: 18 } as const;
export const wordInterval = 2_500;
const overshoot = spring({
  keyframes: [0, 1],
  stiffness: popSpring.stiffness,
  damping: popSpring.damping,
});
const popSamples = Array.from({ length: 14 }, (_, frame) =>
  overshoot.next(frame * 50).value.toFixed(3),
);
export const popEase = `linear(${popSamples.join(", ")}, 1)`;
const observers = new Map<
  string,
  {
    observer: IntersectionObserver;
    listeners: Map<Element, (visible: boolean) => void>;
  }
>();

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
    const margin = rootMargin ?? "0px";
    const ratio = threshold ?? 0;
    const key = `${margin}:${String(ratio)}`;
    let active = observers.get(key);
    if (!active) {
      const listeners = new Map<Element, (visible: boolean) => void>();
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) listeners.get(entry.target)?.(entry.isIntersecting);
        },
        { rootMargin: margin, threshold: ratio },
      );
      active = { observer, listeners };
      observers.set(key, active);
    }
    const { observer, listeners } = active;
    const release = () => {
      observer.unobserve(node);
      listeners.delete(node);
      if (!listeners.size && observers.get(key)?.observer === observer) {
        observer.disconnect();
        observers.delete(key);
      }
    };
    listeners.set(node, (next) => {
      setVisible(next);
      if (once && next) release();
    });
    observer.observe(node);
    return release;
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
