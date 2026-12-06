import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/app/payday/big-payments/")({
  component: lazyRouteComponent(() => import("@/components/fintech/big-payments"), "BigPayments"),
});
