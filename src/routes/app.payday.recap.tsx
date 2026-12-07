import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/app/payday/recap")({
  component: lazyRouteComponent(() => import("@/components/fintech/month-recap"), "MonthRecap"),
});
