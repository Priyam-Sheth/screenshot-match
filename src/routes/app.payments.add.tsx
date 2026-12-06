import { createFileRoute } from "@tanstack/react-router";
import { AddMoney } from "@/components/fintech/payments";

export const Route = createFileRoute("/app/payments/add")({ component: Page });
function Page() {
  return <AddMoney />;
}
