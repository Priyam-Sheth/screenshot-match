import { createFileRoute } from "@tanstack/react-router";
import { TrustScreen } from "@/components/plan/arjun-screens";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/app/arjun/trust")({
  head: () =>
    pageHead(
      "Trust · Arjun",
      "Trust for Arjun's Trade Republic UAE payday plan.",
    ),
  component: TrustScreen,
});
