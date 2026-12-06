import { createFileRoute } from "@tanstack/react-router";
import { Payday } from "@/components/fintech/payday";

export const Route = createFileRoute("/app/payday/")({ component: Page });
function Page() {
  return <Payday />;
}
