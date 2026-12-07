import { createFileRoute } from "@tanstack/react-router";
import { LandingLayout } from "@/components/layouts/landing-layout";
import { BadYear, Faq, Hero, Payday, Trust, TryZero } from "@/components/landing/sections";
import { pageHead } from "@/lib/page-head";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Trade Republic UAE",
      "Trade Republic plans your salary in dirhams the moment it lands, with every fee shown first.",
    ),
  component: Index,
});

function Index() {
  return (
    <LandingLayout>
      <Hero />
      <Payday />
      <BadYear />
      <TryZero />
      <Trust />
      <Faq />
    </LandingLayout>
  );
}
