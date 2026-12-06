import { createFileRoute } from "@tanstack/react-router";
import { PotDetail } from "@/components/fintech/home";
import { potIds } from "@/data/app-demo";
import type { PotId } from "@/data/scenarios";

export const Route = createFileRoute("/app/home/pot/$pot")({ component: Page });
function Page() {
  const { pot } = Route.useParams();
  return <PotDetail pot={potIds.includes(pot as PotId) ? (pot as PotId) : "safety"} />;
}
