import { createFileRoute } from "@tanstack/react-router";
import { ConnectScreen } from "@/components/plan/farah-screens";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/app/farah/connect")({
  head: () => pageHead("Connect your salary account · Farah", "Connect your salary account through AlTareq Open Finance."),
  component: ConnectScreen,
});
