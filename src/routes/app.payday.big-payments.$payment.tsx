import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

const Detail = lazyRouteComponent(
  () => import("@/components/fintech/big-payments"),
  "BigPaymentDetail",
);

export const Route = createFileRoute("/app/payday/big-payments/$payment")({
  component: PaymentPage,
});

function PaymentPage() {
  const { payment } = Route.useParams();
  return <Detail id={payment} />;
}
