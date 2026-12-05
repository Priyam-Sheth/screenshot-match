import { createFileRoute } from "@tanstack/react-router";
import { AppPlaceholder } from "@/components/foundation/placeholder";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/app/arjun/questions")({
  head: () =>
    pageHead(
      "Questions · Arjun",
      "Questions · Arjun placeholder for the Trade Republic UAE payday plan prototype.",
    ),
  component: Page,
});
function Page() {
  return <AppPlaceholder title="Questions" story="arjun" />;
}
