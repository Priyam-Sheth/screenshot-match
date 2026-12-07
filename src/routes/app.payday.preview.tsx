import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/app/payday/preview")({
  component: lazyRouteComponent(
    () => import("@/components/fintech/payday-preview"),
    "PaydayPreview",
  ),
});
