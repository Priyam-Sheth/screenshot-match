import { createFileRoute } from "@tanstack/react-router";
import { FarahConnect } from "@/components/fintech/payday";

export const Route = createFileRoute("/app/farah/protect")({ component: Page });
function Page() {
  return <FarahConnect stage="protect" />;
}
