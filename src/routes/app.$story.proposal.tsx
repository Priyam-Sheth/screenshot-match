import { createFileRoute } from "@tanstack/react-router";
import { StoryProposal } from "@/components/fintech/payday";

export const Route = createFileRoute("/app/$story/proposal")({ component: Page });
function Page() {
  return <StoryProposal story={Route.useParams().story} view="proposal" />;
}
