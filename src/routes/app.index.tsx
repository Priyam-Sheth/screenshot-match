import { createFileRoute } from "@tanstack/react-router";
import { ScenarioScreen } from "@/components/plan/arjun-screens";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/app/")({
  validateSearch: (search: Record<string, unknown>): { help?: boolean } =>
    search["help"] === true || search["help"] === "open" ? { help: true } : {},
  head: () =>
    pageHead(
      "Choose a test scenario",
      "Choose Arjun or Farah in the Trade Republic UAE payday plan prototype.",
    ),
  component: Page,
});
function Page() {
  const { help } = Route.useSearch();
  return <ScenarioScreen helpOpen={help === true} />;
}
