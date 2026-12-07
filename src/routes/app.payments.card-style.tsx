import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/app/payments/card-style")({
  component: lazyRouteComponent(
    () => import("@/components/fintech/card-appearance"),
    "CardAppearance",
  ),
});
