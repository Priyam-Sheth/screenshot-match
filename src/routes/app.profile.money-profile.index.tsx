import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/app/profile/money-profile/")({
  validateSearch: (search: Record<string, unknown>): { consent?: boolean } =>
    search["consent"] === true ? { consent: true } : {},
  component: lazyRouteComponent(
    () => import("@/components/fintech/money-profile"),
    "MoneyProfileScreen",
  ),
});
