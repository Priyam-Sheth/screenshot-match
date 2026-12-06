import { createFileRoute } from "@tanstack/react-router";
import { Order } from "@/components/fintech/invest";

export const Route = createFileRoute("/app/invest/order/$ticker/$side")({ component: Page });
function Page() {
  return (
    <Order
      ticker={Route.useParams().ticker}
      side={Route.useParams().side === "sell" ? "sell" : "buy"}
    />
  );
}
