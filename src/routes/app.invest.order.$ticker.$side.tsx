import { createFileRoute, redirect } from "@tanstack/react-router";
import { Order } from "@/components/fintech/invest";
import { goldTicker } from "@/lib/gold";

export const Route = createFileRoute("/app/invest/order/$ticker/$side")({
  beforeLoad: ({ params }) => {
    if (params.ticker === goldTicker && params.side !== "sell")
      throw redirect({ to: "/app/invest/gold/buy" });
  },
  component: Page,
});
function Page() {
  return (
    <Order
      ticker={Route.useParams().ticker}
      side={Route.useParams().side === "sell" ? "sell" : "buy"}
    />
  );
}
