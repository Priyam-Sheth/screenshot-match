import { createFileRoute } from "@tanstack/react-router";
import { PaydayHistory } from "@/components/fintech/payday";

export const Route = createFileRoute("/app/payday/history/$index")({ component: Page });
function Page() {
  return <PaydayHistory index={Route.useParams().index} />;
}
