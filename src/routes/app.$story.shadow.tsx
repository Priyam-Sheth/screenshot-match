import { createFileRoute, notFound } from "@tanstack/react-router";
import { ShadowScreen } from "@/components/plan/plan-screens";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/app/$story/shadow")({
  beforeLoad: ({ params }) => {
    if (params.story !== "arjun" && params.story !== "farah") throw notFound();
  },
  head: ({ params }) =>
    pageHead(`30 days with AED 0 · ${params.story === "farah" ? "Farah" : "Arjun"}`, "See what your plan would have done without moving a dirham."),
  component: Page,
});
function Page() {
  const { story } = Route.useParams();
  return <ShadowScreen story={story === "farah" ? "farah" : "arjun"} />;
}
