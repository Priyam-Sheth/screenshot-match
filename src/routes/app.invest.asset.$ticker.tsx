import { createFileRoute } from "@tanstack/react-router";
import { AssetDetail } from "@/components/fintech/invest";

export const Route = createFileRoute("/app/invest/asset/$ticker")({ component: Page });
function Page() {
  return <AssetDetail ticker={Route.useParams().ticker} />;
}
