import { createFileRoute } from "@tanstack/react-router";
import { SavingsDetail } from "@/components/fintech/invest";

export const Route = createFileRoute("/app/invest/savings/$ticker")({ component: Page });
function Page() {
  return <SavingsDetail ticker={Route.useParams().ticker} />;
}
