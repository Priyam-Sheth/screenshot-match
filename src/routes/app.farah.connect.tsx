import { createFileRoute } from "@tanstack/react-router";
import { AppPlaceholder } from "@/components/foundation/placeholder";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/app/farah/connect")({
  head: () =>
    pageHead(
      "Connect · Farah",
      "Connect · Farah placeholder for the Trade Republic UAE payday plan prototype.",
    ),
  component: Page,
});
function Page() {
  return <AppPlaceholder title="Connect" story="farah" />;
}
