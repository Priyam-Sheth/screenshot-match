import { createFileRoute, notFound } from "@tanstack/react-router";
import { ApproveScreen } from "@/components/plan/plan-screens";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/app/$story/approve")({
  beforeLoad: ({ params }) => {
    if (params.story !== "arjun" && params.story !== "farah") throw notFound();
  },
  head: ({ params }) =>
    pageHead(`Approve plan · ${params.story === "farah" ? "Farah" : "Arjun"}`, "Confirm what changes before your plan starts."),
  component: Page,
});
function Page() {
  const { story } = Route.useParams();
  return <ApproveScreen story={story === "farah" ? "farah" : "arjun"} />;
}
