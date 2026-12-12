import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/app/profile/money-profile/")({
  component: lazyRouteComponent(
    () => import("@/components/fintech/money-profile"),
    "MoneyProfileScreen",
  ),
});
