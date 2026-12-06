import { createFileRoute, redirect } from "@tanstack/react-router";
import { PotDetail } from "@/components/fintech/home";

export const Route = createFileRoute("/app/home/pot/$pot")({
  beforeLoad: ({ params }) => {
    if (params.pot === "home") throw redirect({ to: "/app/payments/tracking", replace: true });
    if (params.pot === "grow") throw redirect({ to: "/app/invest", replace: true });
  },
  component: Page,
});
function Page() {
  const { pot } = Route.useParams();
  return <PotDetail pot={pot === "bills" ? "bills" : "safety"} />;
}
