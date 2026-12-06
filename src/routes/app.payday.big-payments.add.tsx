import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { paymentKinds, type PaymentKind } from "@/lib/big-payments";

const Add = lazyRouteComponent(() => import("@/components/fintech/big-payments"), "AddBigPayment");

export const Route = createFileRoute("/app/payday/big-payments/add")({
  validateSearch: (search: Record<string, unknown>): { kind?: PaymentKind; edit?: string } => ({
    ...(typeof search["kind"] === "string" && Object.hasOwn(paymentKinds, search["kind"])
      ? { kind: search["kind"] as PaymentKind }
      : {}),
    ...(typeof search["edit"] === "string" ? { edit: search["edit"] } : {}),
  }),
  component: AddPage,
});

function AddPage() {
  const { kind, edit } = Route.useSearch();
  return <Add {...(kind ? { preset: kind } : {})} {...(edit ? { editId: edit } : {})} />;
}
