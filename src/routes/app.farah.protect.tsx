import { createFileRoute } from "@tanstack/react-router";
import { ProtectScreen } from "@/components/plan/farah-screens";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/app/farah/protect")({
  head: () => pageHead("What must stay untouched? · Farah", "Choose what your plan never cuts."),
  component: ProtectScreen,
});
