import { createFileRoute } from "@tanstack/react-router";
import { Proposal } from "@/components/fintech/payday";

export const Route = createFileRoute("/app/payday/done")({ component: Page });
function Page() {
  return <Proposal view="done" />;
}
