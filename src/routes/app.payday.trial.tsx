import { createFileRoute } from "@tanstack/react-router";
import { Proposal } from "@/components/fintech/payday";

export const Route = createFileRoute("/app/payday/trial")({ component: Page });
function Page() {
  return <Proposal view="trial" />;
}
