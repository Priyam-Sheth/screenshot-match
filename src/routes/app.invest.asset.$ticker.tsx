import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { AssetDetail } from "@/components/fintech/invest";
import { goldTicker } from "@/lib/gold";

const GoldDetail = lazyRouteComponent(() => import("@/components/fintech/gold"), "GoldDetail");

export const Route = createFileRoute("/app/invest/asset/$ticker")({ component: Page });
function Page() {
  const { ticker } = Route.useParams();
  return ticker === goldTicker ? <GoldDetail /> : <AssetDetail ticker={ticker} />;
}
