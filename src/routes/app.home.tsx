import { createFileRoute, Outlet, useLocation } from "@tanstack/react-router";
import { Home } from "@/components/fintech/home-overview";

export const Route = createFileRoute("/app/home")({ component: HomeLayout });
function HomeLayout() {
  const isPot = useLocation({
    select: (location) => location.pathname.startsWith("/app/home/pot/"),
  });
  return isPot ? <Outlet /> : <Home />;
}
