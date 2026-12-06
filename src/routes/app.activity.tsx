import { createFileRoute } from "@tanstack/react-router";
import { Transactions } from "@/components/fintech/payments";

export const Route = createFileRoute("/app/activity")({ component: Page });
function Page() {
  return <Transactions />;
}
