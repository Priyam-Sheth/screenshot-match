import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/app/payday/january")({
  component: lazyRouteComponent(() => import("@/components/fintech/plan-skip"), "JanuaryPreview"),
});
