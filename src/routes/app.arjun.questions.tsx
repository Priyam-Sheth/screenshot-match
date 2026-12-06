import { createFileRoute } from "@tanstack/react-router";
import { QuestionsScreen } from "@/components/plan/arjun-screens";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/app/arjun/questions")({
  head: () =>
    pageHead(
      "Questions · Arjun",
      "Questions for Arjun's Trade Republic UAE payday plan.",
    ),
  component: QuestionsScreen,
});
