import { useEffect, useRef } from "react";
import { createFileRoute, Outlet, useLocation } from "@tanstack/react-router";
export const Route = createFileRoute("/app")({ component: AppLayout });
function AppLayout() {
  const path = useLocation({ select: (location) => location.pathname });
  const previous = useRef(path);
  useEffect(() => {
    const from = previous.current;
    previous.current = path;
    if (from === path || path.endsWith("/approve")) return;
    const frame = requestAnimationFrame(() => {
      if (document.querySelector('[role="dialog"]')) return;
      const approval = from.endsWith("/approve") && path.endsWith("/review");
      const selector = approval ? "#approve-plan" : "#main-content h1:not(.sr-only)";
      const target = document.querySelector<HTMLElement>(selector) ?? document.getElementById("main-content");
      if (target) {
        if (target.matches("h1")) target.tabIndex = -1;
        target.focus({ preventScroll: !approval });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [path]);
  return <Outlet />;
}
