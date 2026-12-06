import { createFileRoute } from "@tanstack/react-router";
import { ArjunStart } from "@/components/fintech/payday";

export const Route = createFileRoute("/app/arjun/questions")({ component: Page });
function Page() {
  return <ArjunStart stage="questions" />;
}
