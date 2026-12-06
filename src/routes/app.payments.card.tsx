import { createFileRoute } from "@tanstack/react-router";
import { CardScreen } from "@/components/fintech/payments";

export const Route = createFileRoute("/app/payments/card")({ component: Page });
function Page() {
  return <CardScreen />;
}
