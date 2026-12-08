import { useEffect, useRef, useState, type PointerEvent } from "react";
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
  const system = useMedia("(prefers-reduced-motion: reduce)");
  const [stored, setStored] = useState(false);
  useEffect(() => setStored(readReducedMotion()), []);
  return system || stored;
}

export function readReducedMotion() {
  try {
    const saved = sessionStorage.getItem("trade-republic-app-v2");
    return saved ? JSON.parse(saved)?.state?.reduceMotion === true : false;
  } catch {
    return false;
  }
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

export function useViewportCenter<T extends HTMLElement>() {
  const [offset, setOffset] = useState<number>();
  useEffect(() => {
    function measure() {
      setOffset(Math.floor(window.innerHeight * 0.46));
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  return useVisible<T>({ rootMargin: `-${offset ?? 9999}px 0px`, once: true });
}

export function useActiveLoop(visible: boolean, reduced: boolean) {
  const documentVisible = useDocumentVisible();
  return visible && documentVisible && !reduced;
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
