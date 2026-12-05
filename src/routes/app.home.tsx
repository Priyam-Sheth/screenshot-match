import { createFileRoute } from "@tanstack/react-router";
import { HomeScreen } from "@/components/plan/plan-screens";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/app/home")({
  head: () => pageHead("Home", "Your active payday plan."),
  component: HomeScreen,
});
