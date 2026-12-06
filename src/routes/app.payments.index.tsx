import { createFileRoute } from "@tanstack/react-router";
import { TabEntry } from "@/components/fintech/tab-entry";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/app/payments/")({
  head: () => pageHead("Payments", "Payments in the Trade Republic UAE prototype."),
  component: () => <TabEntry tab="Payments" />,
});
