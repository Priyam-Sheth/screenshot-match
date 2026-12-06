import { createFileRoute } from "@tanstack/react-router";
import { Profile } from "@/components/fintech/profile";

export const Route = createFileRoute("/app/profile/")({ component: Page });
function Page() {
  return <Profile />;
}
