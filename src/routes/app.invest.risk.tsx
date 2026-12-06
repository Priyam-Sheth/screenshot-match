import { createFileRoute } from "@tanstack/react-router";
import { RiskCheck } from "@/components/fintech/managed";

export const Route = createFileRoute("/app/invest/risk")({ component: Page });
function Page() {
  return <RiskCheck />;
}
