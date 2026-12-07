import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import type { AaniMode } from "@/data/aani";

export const Route = createFileRoute("/app/payments/aani")({
  validateSearch: ({ mode: inputMode, request, transaction }: Record<string, unknown>) => {
    const mode: AaniMode =
      inputMode === "request" || inputMode === "split" || inputMode === "incoming"
        ? inputMode
        : "send";
    return {
      mode,
      transaction: typeof transaction === "string" ? transaction : undefined,
      request: typeof request === "string" ? request : undefined,
    };
  },
  component: lazyRouteComponent(() => import("@/components/fintech/aani"), "AaniPage"),
});
