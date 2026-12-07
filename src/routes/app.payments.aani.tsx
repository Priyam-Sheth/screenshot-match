import { createFileRoute } from "@tanstack/react-router";
import { AaniFlow, type AaniMode } from "@/components/fintech/aani";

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
  component: Page,
});

function Page() {
  const search = Route.useSearch();
  return <AaniFlow key={[search.mode, search.transaction, search.request].join(":")} {...search} />;
}
