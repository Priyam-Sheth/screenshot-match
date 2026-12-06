import { createFileRoute } from "@tanstack/react-router";
import { TabEntry } from "@/components/fintech/tab-entry";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/app/home")({
  head: () => pageHead("Home", "Your active payday plan."),
  component: () => <TabEntry tab="Home" />,
});
