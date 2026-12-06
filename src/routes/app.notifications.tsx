import { createFileRoute } from "@tanstack/react-router";
import { Inbox } from "@/components/fintech/inbox";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/app/notifications")({
  head: () => pageHead("Notifications", "Updates for your Trade Republic UAE demo account."),
  component: Inbox,
});
