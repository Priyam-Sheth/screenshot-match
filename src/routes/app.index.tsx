import { createFileRoute, Navigate } from "@tanstack/react-router";
export const Route = createFileRoute("/app/")({
  validateSearch: (search: Record<string, unknown>): { help?: boolean } =>
    search["help"] === true || search["help"] === "open" ? { help: true } : {},
  component: Page,
});
function Page() {
  const { help } = Route.useSearch();
  return <Navigate to={help ? "/app/profile/help" : "/app/home"} replace />;
}
