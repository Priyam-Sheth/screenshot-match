import { createFileRoute } from "@tanstack/react-router";
import { AppPlaceholder } from "@/components/foundation/placeholder";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/app/")({
  validateSearch: (search: Record<string, unknown>): { help?: boolean } =>
    search["help"] === true || search["help"] === "open" ? { help: true } : {},
  head: () =>
    pageHead(
      "Payday plan",
      "Payday plan placeholder for the Trade Republic UAE payday plan prototype.",
    ),
  component: Page,
});
function Page() {
  const { help } = Route.useSearch();
  return <AppPlaceholder title="Payday plan" helpOpen={help === true} />;
}
