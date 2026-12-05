import { createFileRoute, notFound } from "@tanstack/react-router";
import { AppPlaceholder } from "@/components/foundation/placeholder";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/app/$story/shadow")({
  beforeLoad: ({ params }) => {
    if (params.story !== "arjun" && params.story !== "farah") throw notFound();
  },
  head: ({ params }) =>
    pageHead(
      `Shadow · ${params.story === "farah" ? "Farah" : "Arjun"}`,
      "Shadow placeholder for the Trade Republic UAE payday plan prototype.",
    ),
  component: Page,
});
function Page() {
  const { story } = Route.useParams();
  return <AppPlaceholder title="Shadow" story={story === "farah" ? "farah" : "arjun"} />;
}
