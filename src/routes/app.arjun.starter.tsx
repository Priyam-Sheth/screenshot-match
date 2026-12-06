import { createFileRoute } from "@tanstack/react-router";
import { StarterScreen } from "@/components/plan/arjun-screens";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/app/arjun/starter")({
  head: () =>
    pageHead(
      "Starter plan · Arjun",
      "Starter plan for Arjun's Trade Republic UAE payday plan.",
    ),
  component: StarterScreen,
});
