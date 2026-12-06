import { createFileRoute } from "@tanstack/react-router";
import { Tracking } from "@/components/fintech/payments";

export const Route = createFileRoute("/app/payments/tracking/")({ component: Page });
function Page() {
  return <Tracking />;
}
