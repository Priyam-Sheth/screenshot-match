import { createFileRoute } from "@tanstack/react-router";
import { TabEntry } from "@/components/fintech/tab-entry";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/app/profile/")({
  head: () => pageHead("Profile", "Profile in the Trade Republic UAE prototype."),
  component: () => <TabEntry tab="Profile" />,
});
