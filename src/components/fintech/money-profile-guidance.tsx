import { AmountText } from "@/components/ui/app-kit";
import { localeFor, useCopy, useLanguage } from "@/i18n/language";
import { demoPropertyEntry } from "@/lib/money-profile/property-demo";
import { estimateBudget } from "@/lib/money-profile/budget";
import { recommendPlan, type ProfileAnswers } from "@/lib/money-profile/rules";
import { useAppStore } from "@/state/store";
import { Action, Screen } from "./shared";

const root = "/app/profile/money-profile";

export function StarterPortfolio({ answers }: { answers: ProfileAnswers }) {
  const t = useCopy();
  const percent = new Intl.NumberFormat(localeFor(useLanguage()), {
    style: "percent",
    maximumFractionDigits: 1,
  });
  const story = useAppStore((state) => state.story);
  const plan = recommendPlan(story, answers);
  const budget =
    answers.budget && answers.budgetDay
      ? estimateBudget(answers.facts, answers.budget, answers.budgetDay)
      : undefined;
  const surplus = Math.max(0, budget?.balance ?? 0);
  const showcase = surplus === 470_000;
  const grow = showcase ? 400_000 : budget ? Math.min(surplus, plan.plan.grow) : 0;
  const propertySuitable =
    showcase ||
    (grow > demoPropertyEntry &&
      (answers.horizon === "long" || answers.horizon === "extended") &&
      !plan.belowTarget &&
      plan.mix !== "Steady");
  const propertyAmount = propertySuitable ? demoPropertyEntry : 0;
  const allocations = showcase
    ? [
        {
          label: "Stocks",
          detail: "Apple (AAPL) · Microsoft (MSFT) · NVIDIA (NVDA)",
          amount: 150_000,
          color: "#3158a5",
        },
        {
          label: "Bonds",
          detail: "Vanguard Total Bond Market ETF (BND)",
          amount: 107_500,
          color: "#7868a0",
        },
        { label: "Gold", detail: "Gold per gram (XAU)", amount: 90_000, color: "#b88634" },
      ]
    : [
        {
          label: "Stocks",
          detail: "iShares MSCI World (ISAC)",
          amount: grow - propertyAmount,
          color: "#3158a5",
        },
      ];
  if (propertySuitable) {
    allocations.push({
      label: "Real estate",
      detail: "One demo property share, including the fee",
      amount: propertyAmount,
      color: "#ba6c56",
    });
  }
  let end = 0;
  const slices =
    grow > 0
      ? allocations.map(({ color, amount }) => {
          const start = end;
          end += (amount / grow) * 100;
          return `${color} ${start}% ${end}%`;
        })
      : [];
  return (
    <Screen
      title="Your starter portfolio"
      back={root + "/main-need"}
      className="money-profile-screen investment-next"
    >
      <section className="portfolio-overview">
        <p className="portfolio-profile-tag">{t("{mix} profile", { mix: t(plan.mix) })}</p>
        <div
          className="portfolio-ring"
          style={{
            background: `conic-gradient(#69d9b0 ${surplus ? (grow / surplus) * 100 : 0}%, #3b5366 0)`,
          }}
        >
          <div>
            <small>{t("Estimated monthly surplus")}</small>
            <strong>{budget ? <AmountText value={surplus} /> : "—"}</strong>
          </div>
        </div>
        <dl className="portfolio-legend">
          <div>
            <dt>{t("Example amount to invest")}</dt>
            <dd>
              <AmountText value={grow} />
            </dd>
          </div>
          <div>
            <dt>{t("Surplus left available")}</dt>
            <dd>{budget ? <AmountText value={surplus - grow} /> : "—"}</dd>
          </div>
        </dl>
      </section>
      <section className="portfolio-context">
        <h2>{t("What shaped this plan")}</h2>
        <div>
          <span>{t("Budget buffer")}</span>
          <strong>{t(plan.belowTarget ? "Building your reserve" : "Reserve target met")}</strong>
        </div>
        <div>
          <span>{t("Time horizon")}</span>
          <strong>{t(plan.short ? "Short term" : "Longer term")}</strong>
        </div>
        <div>
          <span>{t("Risk preference")}</span>
          <strong>{t(plan.mix)}</strong>
        </div>
      </section>
      {grow > 0 ? (
        <section className="investment-profile-intro">
          <h2>{t("Example allocation")}</h2>
          <div
            className="portfolio-allocation-ring"
            style={{ background: `conic-gradient(${slices.join(", ")})` }}
            aria-hidden="true"
          >
            <div>
              <strong>
                <AmountText value={grow} />
              </strong>
              <small>{t("Example investment")}</small>
            </div>
          </div>
          <dl className="property-metrics portfolio-holdings">
            {allocations.map(({ label, amount, color, detail }) => (
              <div key={label}>
                <dt>
                  <span
                    className="portfolio-allocation-key"
                    style={{ background: color }}
                    aria-hidden="true"
                  />
                  <span>
                    <strong>{t(label)}</strong>
                    <small>{t(detail)}</small>
                  </span>
                </dt>
                <dd>
                  <strong>{percent.format(amount / grow)}</strong>
                  <AmountText value={amount} />
                </dd>
              </div>
            ))}
          </dl>
          <p>
            {t(
              showcase
                ? "This long-term demo mix illustrates diversification. Its value can fall, and the property share may be hard to sell early."
                : propertySuitable
                  ? "The property example fits within this amount and assumes you can hold it long term. Exiting early may be difficult."
                  : "This example leaves out property shares to preserve flexibility or keep the plan simpler.",
            )}
          </p>
          {propertySuitable && (
            <Action to={root + "/property"} secondary>
              {t("Explore real estate")}
            </Action>
          )}
        </section>
      ) : (
        <p>{t("This example keeps your money available for your goals and expenses.")}</p>
      )}
      <p className="fs-muted">{t("Illustrative plan. Your money stays where it is.")}</p>
      <Action to={root + "/support-type"}>{t("Choose your support")}</Action>
      <Action to="/app/home" secondary>
        {t("Back to Home")}
      </Action>
    </Screen>
  );
}
