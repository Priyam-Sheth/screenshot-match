import { createFileRoute } from "@tanstack/react-router";
import { AppPlaceholder } from "@/components/foundation/placeholder";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/app/farah/protect")({
  head: () =>
    pageHead(
      "Protect · Farah",
      "Protect · Farah placeholder for the Trade Republic UAE payday plan prototype.",
    ),
  component: Page,
});
function Page() {
  return <AppPlaceholder title="Protect" story="farah" />;
}
