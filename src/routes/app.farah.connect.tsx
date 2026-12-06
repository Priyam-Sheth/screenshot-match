import { createFileRoute } from "@tanstack/react-router";
import { FarahConnect } from "@/components/fintech/payday";

export const Route = createFileRoute("/app/farah/connect")({ component: Page });
function Page() {
  return <FarahConnect stage="connect" />;
}
