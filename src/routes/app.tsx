import { useEffect } from "react";
import { createFileRoute, Outlet, useLocation, useRouterState } from "@tanstack/react-router";
import { IconContext } from "@phosphor-icons/react/dist/lib/context";
import { LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { DeviceFrame } from "@/components/layouts/app-device";
import { TabBar } from "@/components/layouts/app-tabs";
import { Banner } from "@/components/ui/app-kit";
import { useAppStore } from "@/state/store";
export const Route = createFileRoute("/app")({ component: AppLayout });
function AppLayout() {
  const path = useLocation({ select: (location) => location.pathname });
  const resolvedPath = useRouterState({ select: (state) => state.resolvedLocation?.pathname });
  const restoreSearchFocus = useLocation({
    select: (location) => location.state.restoreSearchFocus,
  });
  const banner = useAppStore((state) => state.banner);
  const dismiss = useAppStore((state) => state.dismissBanner);
  const locked = useAppStore((state) => state.locked);
  const inAppReduced = useAppStore((state) => state.reduceMotion);
  const systemReduced = useReducedMotion();
  const still = inAppReduced || systemReduced;
  useEffect(() => {
    if (locked || path !== resolvedPath) return;
    const frame = requestAnimationFrame(() => {
      if (document.querySelector('[role="dialog"]')) return;
      document.getElementById("app-content")?.scrollTo(0, 0);
      const searchTrigger = restoreSearchFocus
        ? document.querySelector<HTMLElement>('#app-content a[aria-label="Search investments"]')
        : null;
      const target =
        searchTrigger ??
        document.querySelector<HTMLElement>("#app-content h1") ??
        document.getElementById("app-content");
      if (target) {
        if (target.matches("h1")) target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [path, resolvedPath, locked, restoreSearchFocus]);
  return (
    <IconContext.Provider value={{ size: 24, weight: "regular" }}>
      <LayoutGroup id="payday-pots">
        <DeviceFrame
          navigation={<TabBar path={path} />}
          notice={
            !locked && banner ? (
              <Banner
                title={banner.title}
                body={banner.body}
                to={banner.path}
                onDismiss={dismiss}
              />
            ) : null
          }
        >
          <motion.div
            key={path}
            initial={still || locked ? false : { x: 16 }}
            animate={{ x: 0 }}
            transition={
              still
                ? { duration: 0 }
                : { type: "spring", stiffness: 380, damping: 38, duration: 0.35 }
            }
          >
            <Outlet />
          </motion.div>
        </DeviceFrame>
      </LayoutGroup>
    </IconContext.Provider>
  );
}
