import { createFileRoute } from "@tanstack/react-router";
import { LimitsScreen } from "@/components/plan/settings-screens";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/app/settings/limits")({
  head: () =>
    pageHead("Limits", "Limits for the Trade Republic UAE payday plan prototype."),
  component: LimitsScreen,
});
