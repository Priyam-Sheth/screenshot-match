import { createFileRoute, notFound } from "@tanstack/react-router";
import { ProposalScreen } from "@/components/plan/plan-screens";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/app/$story/proposal")({
  beforeLoad: ({ params }) => {
    if (params.story !== "arjun" && params.story !== "farah") throw notFound();
  },
  head: ({ params }) =>
    pageHead(`Your plan for December · ${params.story === "farah" ? "Farah" : "Arjun"}`, "Your payday plan in AED across Bills, Home, Safety and Grow."),
  component: Page,
});
function Page() {
  const { story } = Route.useParams();
  return <ProposalScreen story={story === "farah" ? "farah" : "arjun"} />;
}
