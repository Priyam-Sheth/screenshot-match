import { createFileRoute } from "@tanstack/react-router";
import { Search } from "@/components/fintech/invest";

export const Route = createFileRoute("/app/invest/search")({
  validateSearch: (search: Record<string, unknown>): { category?: "stocks" } =>
    search["category"] === "stocks" ? { category: "stocks" } : {},
  component: Page,
});
function Page() {
  const { category } = Route.useSearch();
  return <Search key={category} {...(category === "stocks" ? { initialFilter: "Stocks" } : {})} />;
}
