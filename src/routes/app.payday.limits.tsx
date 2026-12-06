import { createFileRoute } from "@tanstack/react-router";
import { Limits } from "@/components/fintech/payday";

export const Route = createFileRoute("/app/payday/limits")({ component: Page });
function Page() {
  return <Limits />;
}
