import { createFileRoute } from "@tanstack/react-router";
import { Home } from "@/components/fintech/home";

export const Route = createFileRoute("/app/home")({ component: Page });
function Page() { return <Home />; }
