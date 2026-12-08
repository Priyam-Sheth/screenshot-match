import { useEffect, useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import {
  createFileRoute,
  Outlet,
  useLocation,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import { IconContext } from "@phosphor-icons/react/dist/lib/context";
import {
  LayoutGroup,
  LazyMotion,
  MotionConfig,
  useReducedMotion,
  type FeatureBundle,
} from "framer-motion";
import { div as MotionDiv } from "framer-motion/m";
import { DeviceFrame } from "@/components/layouts/app-device";
import { TabBar } from "@/components/layouts/app-tabs";
import { Banner } from "@/components/ui/app-kit";
import { useAppStore } from "@/state/store";
import { DemoProvider } from "@/context/demo-context";
export const Route = createFileRoute("/app")({ component: AppLayout });
const roots = ["/app/home", "/app/invest", "/app/payday", "/app/payments", "/app/profile"];
const spring = { type: "spring", stiffness: 380, damping: 38, duration: 0.35 } as const;
let motionFeatures: Promise<FeatureBundle> | undefined;
const loadMotion = () =>
  (motionFeatures ??= new Promise<FeatureBundle>((resolve, reject) => {
    const load = () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", load);
      window.removeEventListener("keydown", load);
      void import("@/components/layouts/app-motion-features").then(
        (module) => resolve(module.default),
        reject,
      );
    };
    const timer = window.setTimeout(load, 8000);
    window.addEventListener("pointerdown", load, { once: true, passive: true });
    window.addEventListener("keydown", load, { once: true });
  }));

function AppLayout() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <DemoProvider>
        <AppChrome />
      </DemoProvider>
    </QueryClientProvider>
  );
}

function AppChrome() {
  const router = useRouter();
  const path = useLocation({ select: (location) => location.pathname });
  const resolvedPath = useRouterState({ select: (state) => state.resolvedLocation?.pathname });
  const restoreSearchFocus = useLocation({
    select: (location) => location.state.restoreSearchFocus,
  });
  const banner = useAppStore((state) => state.banner);
  const dismiss = useAppStore((state) => state.dismissBanner);
  const locked = useAppStore((state) => state.locked);
  const onboarding = path.startsWith("/app/onboarding");
  const recap = path === "/app/payday/recap";
  const rtl = useAppStore((state) => state.language === "ar");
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
        document.documentElement.dataset["appSlide"] = rtl ? "rtl" : "ltr";
        setDirection(next);
      }),
    [router, rtl, still],
  );
  useEffect(() => {
    if ((locked && !onboarding) || path !== resolvedPath) return;
    const frame = requestAnimationFrame(() => {
      if (document.querySelector('[role="dialog"]')) return;
      document.getElementById("app-content")?.scrollTo(0, 0);
      const searchTrigger = restoreSearchFocus
        ? document.querySelector<HTMLElement>('#app-content a[data-action="Search investments"]')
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
  }, [path, resolvedPath, locked, onboarding, restoreSearchFocus]);
  return (
    <IconContext.Provider value={{ size: 24, weight: "regular" }}>
      <LazyMotion features={loadMotion}>
        <MotionConfig reducedMotion={still ? "always" : "never"}>
          <LayoutGroup id="payday-pots">
            <DeviceFrame
              path={path}
              onBack={() => {
                if (router.history.canGoBack()) router.history.back();
                else {
                  const target = document.querySelector<HTMLAnchorElement>(
                    '.fs-nav a[data-action="Back"]',
                  );
                  if (target) void router.navigate({ to: target.pathname });
                }
              }}
              onRefresh={() => router.invalidate()}
              navigation={onboarding || recap ? null : <TabBar path={path} />}
              notice={
                !locked && !onboarding && !recap && banner ? (
                  <Banner
                    id={banner.id}
                    title={banner.title}
                    body={banner.body}
                    {...(banner.amount === undefined ? {} : { amount: banner.amount })}
                    {...(banner.budget === undefined ? {} : { budget: banner.budget })}
                    {...(banner.time ? { time: banner.time } : {})}
                    {...(banner.data ? { data: banner.data } : {})}
                    to={banner.path}
                    onDismiss={dismiss}
                  />
                ) : null
              }
            >
              <MotionDiv
                key={path}
                className="fs-route-layer"
                initial={
                  still ||
                  locked ||
                  !direction ||
                  typeof globalThis.document?.startViewTransition === "function"
                    ? false
                    : { x: direction > 0 ? (rtl ? "-100%" : "100%") : rtl ? "30%" : "-30%" }
                }
                animate={{ x: 0 }}
                transition={still ? { duration: 0 } : spring}
              >
                <Outlet />
              </MotionDiv>
            </DeviceFrame>
          </LayoutGroup>
        </MotionConfig>
      </LazyMotion>
    </IconContext.Provider>
  );
}
