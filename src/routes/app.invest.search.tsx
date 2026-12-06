import { createFileRoute } from "@tanstack/react-router";
import { Search } from "@/components/fintech/invest";

export const Route = createFileRoute("/app/invest/search")({ component: Page });
function Page() {
  return <Search />;
}
