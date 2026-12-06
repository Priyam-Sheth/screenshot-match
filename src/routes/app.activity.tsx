import { createFileRoute } from "@tanstack/react-router";
import { ActivityScreen } from "@/components/plan/settings-screens";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/app/activity")({
  head: () =>
    pageHead("Activity", "Activity for the Trade Republic UAE payday plan prototype."),
  component: ActivityScreen,
});
