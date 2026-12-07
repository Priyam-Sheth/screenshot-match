import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/app/settings/zakat")({
  component: lazyRouteComponent(() => import("@/components/fintech/zakat"), "ZakatEstimate"),
});
