import { createFileRoute } from "@tanstack/react-router";
import { Payments } from "@/components/fintech/payment-overview";

export const Route = createFileRoute("/app/payments/")({ component: Page });
function Page() {
  return <Payments />;
}
