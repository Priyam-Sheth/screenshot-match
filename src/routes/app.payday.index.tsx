import { createFileRoute } from "@tanstack/react-router";
import { TabEntry } from "@/components/fintech/tab-entry";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/app/payday/")({
  head: () => pageHead("Payday", "Payday in the Trade Republic UAE prototype."),
  component: () => <TabEntry tab="Payday" />,
});
