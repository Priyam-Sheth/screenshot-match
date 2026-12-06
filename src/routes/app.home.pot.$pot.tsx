import { createFileRoute } from "@tanstack/react-router";
import { PotDetail } from "@/components/fintech/home";
import { potIds } from "@/data/app-demo";
import type { PotId } from "@/data/scenarios";

export const Route = createFileRoute("/app/home/pot/$pot")({ component: Page });
function Page() { return <PotDetail pot={potIds.includes(Route.useParams().pot as PotId) ? Route.useParams().pot as PotId : "safety"} />; }
