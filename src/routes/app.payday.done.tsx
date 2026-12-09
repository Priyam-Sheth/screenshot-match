import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Proposal } from "@/components/fintech/payday";
import { Action, Screen } from "@/components/fintech/shared";
import { Button, SuccessCheck } from "@/components/ui/app-kit";
import { demoDates } from "@/data/demo-month";
import { useCopy, useLanguage } from "@/i18n/language";
import { paydayDateLabel } from "@/lib/payday-status";
import { useAppStore } from "@/state/store";

export const Route = createFileRoute("/app/payday/done")({ component: Page });
function Page() {
  const t = useCopy();
  const language = useLanguage();
  const navigate = useNavigate();
  const queued = useAppStore(
    (state) => state.demoNow < demoDates.payday && Boolean(state.preapprovals[state.story]),
  );
  if (!queued) return <Proposal view="done" />;
  return (
    <Screen title="Approved" back="/app/payday">
      <SuccessCheck />
      <p>{t("Runs {date} when your salary lands", { date: paydayDateLabel(language) })}</p>
      <p className="fs-muted">{t("Cancel anytime before then")}</p>
      <div className="fs-actions">
        <Action to="/app/home">Done</Action>
        <Button
          variant="secondary"
          onClick={() => {
            useAppStore.getState().cancelPreapproval();
            void navigate({ to: "/app/payday/preview", replace: true });
          }}
        >
          {t("Cancel plan")}
        </Button>
      </div>
    </Screen>
  );
}
