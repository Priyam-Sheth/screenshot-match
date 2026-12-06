import { useEffect, useState } from "react";
import {
  createFileRoute,
  Outlet,
  useLocation,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import { IconContext } from "@phosphor-icons/react/dist/lib/context";
import { LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { DeviceFrame } from "@/components/layouts/app-device";
import { TabBar } from "@/components/layouts/app-tabs";
import { Banner } from "@/components/ui/app-kit";
import { useAppStore } from "@/state/store";
export const Route = createFileRoute("/app")({ component: AppLayout });
const roots = ["/app/home", "/app/invest", "/app/payday", "/app/payments", "/app/profile"];
const spring = { type: "spring", stiffness: 380, damping: 38, duration: 0.35 } as const;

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
        const fromApp = fromLocation?.pathname.startsWith("/app/");
        const toApp = toLocation.pathname.startsWith("/app/");
        const next =
          still || !fromLocation || !fromApp || !toApp || roots.includes(toLocation.pathname)
            ? 0
            : toLocation.state.__TSR_index < fromLocation.state.__TSR_index
              ? -1
              : 1;
        document.documentElement.dataset["appNavigation"] =
          next > 0 ? "push" : next < 0 ? "pop" : "tab";
        setDirection(next);
      }),
    [router, still],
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
          <motion.div
            key={path}
            className="fs-route-layer"
            initial={
              still ||
              locked ||
              !direction ||
              typeof globalThis.document?.startViewTransition === "function"
                ? false
                : { x: direction > 0 ? "100%" : "-30%" }
            }
            animate={{ x: 0 }}
            transition={still ? { duration: 0 } : spring}
          >
            <Outlet />
          </motion.div>
        </DeviceFrame>
      </LayoutGroup>
    </IconContext.Provider>
  );
}
