import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/app/settings/halal")({
  component: lazyRouteComponent(
    () => import("@/components/fintech/halal-settings"),
    "HalalSettings",
  ),
});
