import { createFileRoute } from "@tanstack/react-router";
import { AppPlaceholder } from "@/components/foundation/placeholder";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/app/activity")({
  head: () =>
    pageHead("Activity", "Activity placeholder for the Trade Republic UAE payday plan prototype."),
  component: Page,
});
function Page() {
  return <AppPlaceholder title="Activity" />;
}
