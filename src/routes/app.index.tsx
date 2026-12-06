import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/app/")({
  validateSearch: (search: Record<string, unknown>): { help?: boolean } =>
    search["help"] === true || search["help"] === "open" ? { help: true } : {},
  beforeLoad: ({ search }) => {
    throw redirect({ to: search.help ? "/app/profile/help" : "/app/home", replace: true });
  },
});
