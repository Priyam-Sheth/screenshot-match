import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { LiveRegion } from "@/components/foundation/primitives";
import {
  demoSessionKey,
  freshDemoSettings,
  restoreDemoSettings,
  type DemoSettings,
} from "./demo-state";
interface DemoContextValue {
  settings: DemoSettings;
  updateSettings: (patch: Partial<DemoSettings>) => void;
  resetDemo: () => void;
  announce: (message: string) => void;
}
const DemoContext = createContext<DemoContextValue | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<DemoSettings>(freshDemoSettings);
  const [hydrated, setHydrated] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  useEffect(() => {
    try {
      setSettings(restoreDemoSettings(sessionStorage.getItem(demoSessionKey)));
    } catch {
      /* Storage can be unavailable in private browsing. */
    }
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem(demoSessionKey, JSON.stringify(settings));
    } catch {
      /* Keep the demo usable without storage. */
    }
    const html = document.documentElement;
    html.dataset["reduceMotion"] = String(settings.reduceMotion);
    html.dataset["reduceTransparency"] = String(settings.reduceTransparency);
    html.style.setProperty("--text-scale", String(settings.textSize / 100));
  }, [settings, hydrated]);
  const value: DemoContextValue = {
    settings,
    updateSettings: (patch) => setSettings((previous) => ({ ...previous, ...patch })),
    resetDemo: () => {
      setSettings(freshDemoSettings());
      setAnnouncement("Demo reset");
    },
    announce: setAnnouncement,
  };
  return (
    <DemoContext.Provider value={value}>
      <MotionConfig reducedMotion={settings.reduceMotion ? "always" : "user"}>
        {children}
        <LiveRegion>{announcement}</LiveRegion>
      </MotionConfig>
    </DemoContext.Provider>
  );
}
export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error("Demo controls must be inside DemoProvider.");
  return context;
}
