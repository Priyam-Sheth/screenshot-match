import { createFileRoute, notFound } from "@tanstack/react-router";
import { AppPlaceholder } from "@/components/foundation/placeholder";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/app/$story/approve")({
  beforeLoad: ({ params }) => {
    if (params.story !== "arjun" && params.story !== "farah") throw notFound();
  },
  head: ({ params }) =>
    pageHead(
      `Approve · ${params.story === "farah" ? "Farah" : "Arjun"}`,
      "Approve placeholder for the Trade Republic UAE payday plan prototype.",
    ),
  component: Page,
});
function Page() {
  const { story } = Route.useParams();
  return <AppPlaceholder title="Approve" story={story === "farah" ? "farah" : "arjun"} />;
}
