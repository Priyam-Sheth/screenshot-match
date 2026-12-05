import { createFileRoute, notFound } from "@tanstack/react-router";
import { AppPlaceholder } from "@/components/foundation/placeholder";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/app/$story/proposal")({
  beforeLoad: ({ params }) => {
    if (params.story !== "arjun" && params.story !== "farah") throw notFound();
  },
  head: ({ params }) =>
    pageHead(
      `Proposal · ${params.story === "farah" ? "Farah" : "Arjun"}`,
      "Proposal placeholder for the Trade Republic UAE payday plan prototype.",
    ),
  component: Page,
});
function Page() {
  const { story } = Route.useParams();
  return <AppPlaceholder title="Proposal" story={story === "farah" ? "farah" : "arjun"} />;
}
