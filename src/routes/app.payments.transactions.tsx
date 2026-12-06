import { createFileRoute } from "@tanstack/react-router";
import { Transactions } from "@/components/fintech/payments";

export const Route = createFileRoute("/app/payments/transactions")({ component: Page });
function Page() {
  return <Transactions />;
}
