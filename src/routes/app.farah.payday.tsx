import { createFileRoute } from "@tanstack/react-router";
import { PaydayScreen } from "@/components/plan/farah-screens";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/app/farah/payday")({
  head: () => pageHead("Payday notification · Farah", "Your salary landed and your plan is ready."),
  component: PaydayScreen,
});
