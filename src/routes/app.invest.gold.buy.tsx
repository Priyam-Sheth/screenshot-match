import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/app/invest/gold/buy")({
  component: lazyRouteComponent(() => import("@/components/fintech/gold"), "GoldBuy"),
});
