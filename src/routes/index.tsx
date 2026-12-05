import { createFileRoute } from "@tanstack/react-router";
import { LandingLayout } from "@/components/layouts/landing-layout";
import { pageHead } from "@/lib/page-head";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Trade Republic UAE",
      "Trade Republic UAE payday plan prototype with demo data. Not an offer of financial services.",
    ),
  component: Index,
});

// IMPORTANT: Replace this placeholder. See ./README.md for routing conventions.
function Index() {
  return (
    <LandingLayout>
      <h1 className="tr-landing-title">Trade Republic UAE</h1>
    </LandingLayout>
  );
}
