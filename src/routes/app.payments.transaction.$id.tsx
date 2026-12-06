import { createFileRoute } from "@tanstack/react-router";
import { TransactionDetail } from "@/components/fintech/payments";

export const Route = createFileRoute("/app/payments/transaction/$id")({ component: Page });
function Page() {
  return <TransactionDetail id={Route.useParams().id} />;
}
