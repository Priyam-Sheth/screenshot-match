import { WarningCircle } from "@phosphor-icons/react/dist/csr/WarningCircle";
import { Check } from "@phosphor-icons/react/dist/csr/Check";
import { Clock } from "@phosphor-icons/react/dist/csr/Clock";
import { AmountText, Button, ListRow, NotificationCopy, Sheet } from "@/components/ui/app-kit";
import { useCopy, useLanguage } from "@/i18n/language";
import { appMoney } from "@/lib/app-money";
import { spendCategories, spendingPace, spendToDate } from "@/lib/spend-pace";
import { planRemainder, useAppStore, useWallet } from "@/state/store";
import { TransactionLogo } from "./brand-logo";

export function MidMonthCheck() {
  const t = useCopy();
  const language = useLanguage();
  const wallet = useWallet();
  const story = useAppStore((state) => state.story);
  const day = useAppStore((state) => state.demoNow);
  const hidden = useAppStore((state) => state.hiddenAmounts);
  const updateWallet = useAppStore((state) => state.updateWallet);
  if (!wallet.approved || wallet.halfwayDismissed) return null;
  const spent = spendToDate(wallet.history, day);
  const budget = planRemainder(story, wallet);
  const pace = spendingPace(spent, budget, day);
  if (!pace.visible) return null;
  const status = pace.status;
  const Icon = status === "over" ? WarningCircle : status === "ahead" ? Clock : Check;
  const categories = spendCategories(wallet.history, day);
  const evenPercent = Math.round((pace.elapsed / (pace.elapsed + pace.remaining)) * 100);
  const fill = budget > 0 ? Math.min(1, spent / budget) : Number(spent > 0);
  const chartLabel = t("{spent} spent of {budget}. Even pace: {percent}%.", {
    spent: appMoney(spent, "AED", false, language).accessible,
    budget: appMoney(budget, "AED", false, language).accessible,
    percent: evenPercent,
  });
  return (
    <section className="fs-pace" aria-labelledby="halfway-title">
      <h2 id="halfway-title">{t("Halfway check")}</h2>
      <p className="fs-pace-tally">
        <NotificationCopy message="{amount} of {budget} spent" amount={spent} budget={budget} />
      </p>
      {!hidden && (
        <div
          className="fs-pace-track"
          role="img"
          aria-label={chartLabel}
          data-over={status === "over"}
        >
          <span style={{ inlineSize: `${fill * 100}%` }} />
          <i style={{ insetInlineStart: `${evenPercent}%` }} />
        </div>
      )}
      {!hidden && (
        <ul className="sr-only">
          <li>{chartLabel}</li>
        </ul>
      )}
      <p className="fs-pace-status" data-status={status}>
        <Icon size={18} aria-hidden="true" />
        <span>
          {status === "over" ? (
            <NotificationCopy
              message="Over by {amount} · your pots are untouched"
              amount={pace.over}
            />
          ) : status === "ahead" ? (
            <NotificationCopy
              message={t("A bit ahead of pace · {amount} a day for the next {days} days", {
                days: pace.remaining,
              })}
              amount={pace.daily}
            />
          ) : (
            t("On track")
          )}
        </span>
      </p>
      <Sheet
        title="See where it went"
        trigger={<Button variant="secondary">{t("See where it went")}</Button>}
      >
        <p className="fs-muted">{t("Compared with the same days last month.")}</p>
        <ul className="fs-pace-categories">
          {categories.map(({ name, current, previous, merchant }) => (
            <li key={name}>
              <ListRow
                title={name}
                leading={<TransactionLogo transaction={merchant} />}
                trailing={<AmountText value={current} />}
                subtitle={
                  <>
                    {t("Last month")} · <AmountText value={previous} />
                  </>
                }
              />
            </li>
          ))}
        </ul>
      </Sheet>
      <Button variant="ghost" onClick={() => updateWallet({ halfwayDismissed: true })}>
        {t("Dismiss for this month")}
      </Button>
    </section>
  );
}
