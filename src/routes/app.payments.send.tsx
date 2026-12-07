import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/app/payments/send")({
  component: lazyRouteComponent(() => import("@/components/fintech/aani-entry"), "SendOptions"),
});
