import { createFileRoute } from "@tanstack/react-router";
import { Landing } from "@/landing/landing";
import { landingHead } from "@/landing/head";

export const Route = createFileRoute("/")({
  head: () => landingHead("en"),
  component: () => <Landing locale="en" />,
});
