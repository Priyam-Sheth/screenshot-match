import { createFileRoute, notFound } from "@tanstack/react-router";
import { ReviewScreen } from "@/components/plan/plan-screens";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/app/$story/review")({
  beforeLoad: ({ params }) => {
    if (params.story !== "arjun" && params.story !== "farah") throw notFound();
  },
  head: ({ params }) =>
    pageHead(`Review before you approve · ${params.story === "farah" ? "Farah" : "Arjun"}`, "Every pot, fee and protected item before you approve."),
  component: Page,
});
function Page() {
  const { story } = Route.useParams();
  return <ReviewScreen story={story === "farah" ? "farah" : "arjun"} />;
}
