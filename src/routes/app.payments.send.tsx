import { createFileRoute } from "@tanstack/react-router";
import { SendMoney } from "@/components/fintech/payments";

export const Route = createFileRoute("/app/payments/send")({ component: Page });
function Page() {
  return <SendMoney />;
}
