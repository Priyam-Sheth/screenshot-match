import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/app/profile/money-profile/$profileStep")({
  validateSearch: (search) => ({
    ...(search["edit"] === true ? { edit: true as const } : {}),
    ...(typeof search["order"] === "string" && /^[A-Z0-9]{1,12}$/.test(search["order"])
      ? { order: search["order"] }
      : {}),
  }),
  component: lazyRouteComponent(
    () => import("@/components/fintech/money-profile"),
    "MoneyProfileScreen",
  ),
});
