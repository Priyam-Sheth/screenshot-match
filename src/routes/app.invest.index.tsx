import { createFileRoute } from "@tanstack/react-router";
import { Invest } from "@/components/fintech/invest";

export const Route = createFileRoute("/app/invest/")({ component: Page });
function Page() {
  return <Invest />;
}
