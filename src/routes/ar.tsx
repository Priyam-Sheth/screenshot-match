import { createFileRoute } from "@tanstack/react-router";
import { Landing } from "@/landing/landing";
import { landingHead } from "@/landing/head";

export const Route = createFileRoute("/ar")({
  head: () => landingHead("ar"),
  component: () => (
    <div id="public-landing">
      <Landing locale="ar" />
    </div>
  ),
});
