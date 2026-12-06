import { useEffect, useState } from "react";
import {
  createFileRoute,
  Outlet,
  useLocation,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import { IconContext } from "@phosphor-icons/react/dist/lib/context";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { DeviceFrame } from "@/components/layouts/app-device";
import { TabBar } from "@/components/layouts/app-tabs";
import { Banner } from "@/components/ui/app-kit";
import { useAppStore } from "@/state/store";
export const Route = createFileRoute("/app")({ component: AppLayout });
const roots = ["/app/home", "/app/invest", "/app/payday", "/app/payments", "/app/profile"];
const spring = { type: "spring", stiffness: 380, damping: 38, duration: 0.35 } as const;
const routeMotion = {
  enter: (direction: number) => ({ x: direction > 0 ? "100%" : direction < 0 ? "-30%" : 0 }),
  active: { x: 0 },
  exit: (direction: number) => ({
    x: direction > 0 ? "-30%" : direction < 0 ? "100%" : 0,
    opacity: direction === 0 ? 0 : 1,
    position: "absolute" as const,
    inset: 0,
    pointerEvents: "none" as const,
  }),
};

function AppLayout() {
  const router = useRouter();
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
  const [direction, setDirection] = useState(0);
  useEffect(
    () =>
      router.subscribe("onBeforeNavigate", ({ fromLocation, toLocation }) => {
        if (!fromLocation || roots.includes(toLocation.pathname)) {
          setDirection(0);
        } else {
          setDirection(toLocation.state.__TSR_index < fromLocation.state.__TSR_index ? -1 : 1);
        }
      }),
    [router],
  );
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
        document.querySelector<HTMLElement>("#app-content .fs-route-layer:last-child h1") ??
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
          path={path}
          onBack={() => {
            if (router.history.canGoBack()) router.history.back();
            else {
              const target = document.querySelector<HTMLAnchorElement>(
                '.fs-nav a[aria-label="Back"]',
              );
              if (target) void router.navigate({ to: target.pathname });
            }
          }}
          onRefresh={() => router.invalidate()}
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
          <AnimatePresence initial={false} custom={still || locked ? 0 : direction}>
            <motion.div
              key={path}
              className="fs-route-layer"
              data-push={!still && direction > 0}
              custom={still || locked ? 0 : direction}
              variants={routeMotion}
              initial={still || locked || !direction ? false : "enter"}
              animate="active"
              exit="exit"
              transition={still || locked || !direction ? { duration: 0 } : spring}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </DeviceFrame>
      </LayoutGroup>
    </IconContext.Provider>
  );
}
