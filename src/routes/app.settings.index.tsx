import { createFileRoute } from "@tanstack/react-router";
import { SettingsScreen } from "@/components/plan/settings-screens";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/app/settings/")({
  head: () =>
    pageHead("Settings", "Settings for the Trade Republic UAE payday plan prototype."),
  component: SettingsScreen,
});
