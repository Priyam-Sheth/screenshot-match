import { createFileRoute } from "@tanstack/react-router";
import { AppPlaceholder } from "@/components/foundation/placeholder";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/app/arjun/starter")({
  head: () =>
    pageHead(
      "Starter plan · Arjun",
      "Starter plan · Arjun placeholder for the Trade Republic UAE payday plan prototype.",
    ),
  component: Page,
});
function Page() {
  return <AppPlaceholder title="Starter plan" story="arjun" />;
}
