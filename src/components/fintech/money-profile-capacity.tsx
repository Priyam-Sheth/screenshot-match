import { useEffect, useState } from "react";
import { AmountText, Button } from "@/components/ui/app-kit";
import { Dirham } from "@/components/ui/dirham";
import { localeFor, useCopy, useLanguage } from "@/i18n/language";
import { appMoney } from "@/lib/app-money";
import { budgetMonths, estimateBudget, type BudgetAnswers } from "@/lib/money-profile/budget";
import type { ProfileFacts } from "@/lib/money-profile/rules";
import { useAppStore } from "@/state/store";

function monthLabel(month: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${month}-01T00:00:00Z`));
}

function AmountField({
  label,
  value,
  change,
}: {
  label: string;
  value: number | undefined;
  change: (amount: number | undefined) => void;
}) {
  const t = useCopy();
  return (
    <label className="money-profile-field">
      <span>
        {t(label)} <Dirham />
        <span className="sr-only"> {t("UAE dirhams")}</span>
      </span>
      <input
        type="number"
        min="0"
        max="10000000"
        step="0.01"
        inputMode="decimal"
        placeholder="0"
        value={value === undefined ? "" : value / 100}
        onChange={(event) => {
          const { value, valueAsNumber, validity } = event.currentTarget;
          if (!value) change(undefined);
          else if (validity.valid) change(Math.round(valueAsNumber * 100));
        }}
      />
    </label>
  );
}

export function CapacityQuestions({
  answers,
  day,
  change,
  submit,
}: {
  answers: BudgetAnswers;
  day: string;
  change: (answers: BudgetAnswers) => void;
  submit: () => void;
}) {
  const t = useCopy();
  const locale = localeFor(useLanguage());
  return (
    <form
      className="capacity-form"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <p className="fs-muted">{t("Add only amounts missing from the previous screen.")}</p>
      <AmountField
        label="Extra monthly income"
        value={answers.extraIncome}
        change={(extraIncome) => change({ ...answers, extraIncome })}
      />
      <AmountField
        label="Extra monthly spending"
        value={answers.extraExpenses}
        change={(extraExpenses) => change({ ...answers, extraExpenses })}
      />
      <details
        className="capacity-one-off"
        open={Boolean(answers.incoming?.amount || answers.outgoing?.amount) || undefined}
      >
        <summary>{t("One-off income or expenses")}</summary>
        <p className="fs-muted">{t("Optional · Add the amount and month.")}</p>
        {(["incoming", "outgoing"] as const).map((key) => (
          <div className="capacity-event" key={key}>
            <AmountField
              label={key === "incoming" ? "One-off income" : "One-off expense"}
              value={answers[key]?.amount}
              change={(amount) => change({ ...answers, [key]: { ...answers[key], amount } })}
            />
            <label className="money-profile-field">
              {t(key === "incoming" ? "Expected income month" : "Expected expense month")}
              <select
                value={answers[key]?.month ?? ""}
                required={Boolean(answers[key]?.amount)}
                onChange={(event) =>
                  change({
                    ...answers,
                    [key]: { ...answers[key], month: event.currentTarget.value },
                  })
                }
              >
                <option value="">{t("Select a month")}</option>
                {budgetMonths(day).map((month) => (
                  <option key={month} value={month}>
                    {monthLabel(month, locale)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        ))}
      </details>
      <Button type="submit">{t("Continue")}</Button>
    </form>
  );
}

export function CapacityAnalysis({ complete }: { complete: () => void }) {
  const t = useCopy();
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const started = Date.now();
    const timer = window.setInterval(() => {
      const percent = Math.min(100, Math.floor((Date.now() - started) / 18));
      setProgress(percent);
      if (percent === 100) complete();
    }, 100);
    return () => window.clearInterval(timer);
  }, [complete]);
  return (
    <div className="capacity-analysis">
      <div
        className="capacity-ring"
        role="progressbar"
        aria-label={t("Budget analysis")}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        style={{ background: `conic-gradient(var(--fs-ink) ${progress}%, var(--fs-divider) 0)` }}
      >
        <strong aria-hidden="true">{progress}%</strong>
      </div>
      <p className="fs-muted">{t("Putting your budget together")}</p>
      <ul className="capacity-checklist">
        {["Salary", "Rent", "Family transfers", "Bills"].map((item, index) => (
          <li key={item}>
            {t(item)} {progress >= (index + 1) * 20 && <span aria-label={t("Checked")}>✓</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function CapacityResult({
  facts,
  answers,
  day,
  onContinue,
  onHome,
}: {
  facts: ProfileFacts;
  answers: BudgetAnswers;
  day: string;
  onContinue: () => void;
  onHome: () => void;
}) {
  const t = useCopy();
  const locale = localeFor(useLanguage());
  const { current, cashFlowMonths, reserve, balance, billsAndFamily, everydaySpend } =
    estimateBudget(facts, answers, day);
  const surplus = Math.max(0, balance);
  const share = current.income ? surplus / current.income : 0;
  const percent = new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 1,
  }).format(share);
  const rows: [string, number][] = [
    ["Money in", current.income],
    ["Bills and family", billsAndFamily],
    ["Everyday spending", everydaySpend],
  ];
  const otherExpenses = current.expenses - billsAndFamily - everydaySpend;
  if (otherExpenses) rows.push(["Other expenses this month", otherExpenses]);
  if (reserve) rows.push(["Set aside for upcoming expenses", reserve]);
  rows.push(["Left each month", surplus]);
  if (balance < 0) rows.push(["Estimated shortfall", -balance]);
  const spent = current.income ? Math.min(1, current.expenses / current.income) : 0;
  const reserved = current.income ? Math.min(1 - spent, reserve / current.income) : 0;
  return (
    <>
      <section className="capacity-summary">
        <h2>{monthLabel(current.month, locale)}</h2>
        <p className="capacity-headline">
          {t("{share} of this month’s income is left after expenses and money set aside.", {
            share: percent,
          })}
        </p>
        <div className="capacity-bar" aria-hidden="true">
          <span style={{ flexBasis: `${spent * 100}%` }} />
          <span style={{ flexBasis: `${reserved * 100}%` }} />
          <span style={{ flexBasis: `${share * 100}%` }} />
        </div>
        <dl>
          {rows.map(([label, amount]) => (
            <div
              key={label}
              data-budget-tone={
                label === "Expenses" || label === "Estimated shortfall"
                  ? "expense"
                  : label === "Estimated surplus"
                    ? "surplus"
                    : "income"
              }
            >
              <dt>{t(label)}</dt>
              <dd>
                <AmountText value={amount} />
              </dd>
            </div>
          ))}
        </dl>
        <p className="fs-muted">
          {t(
            "This is an estimate based on the information you provided. Rent paid by cheque is spread across the year.",
          )}
        </p>
        {!!facts.schoolSetAside && (
          <p className="fs-muted">
            {t("The outlook excludes school fees you’ve already set aside.")}
          </p>
        )}
      </section>
      <BudgetOutlook months={cashFlowMonths} />
      <p>
        {t(
          surplus > 0
            ? "Next, we’ll ask how comfortable you feel investing some of this surplus."
            : "Your budget shows no surplus right now. You can return home and still choose Invest on your own.",
        )}
      </p>
      <Button onClick={surplus > 0 ? onContinue : onHome}>
        {t(surplus > 0 ? "Continue" : "Back to Home")}
      </Button>
    </>
  );
}

export function BudgetOutlook({ months }: { months: ReturnType<typeof estimateBudget>["months"] }) {
  const t = useCopy();
  const language = useLanguage();
  const locale = localeFor(language);
  const hidden = useAppStore((state) => state.hiddenAmounts);
  const [selected, setSelected] = useState("");
  const active = months.find((month) => month.month === selected);
  const balances = months.map(({ income, expenses }) => income - expenses);
  const low = Math.min(0, ...balances);
  const high = Math.max(0, ...balances);
  const padding = Math.max((high - low) * 0.12, 100);
  const y = (value: number) => 12 + ((high + padding - value) / (high - low + padding * 2)) * 80;
  const rtl = locale.startsWith("ar");
  const points = balances.map((value, index) => {
    const x = 10 + (index / Math.max(1, months.length - 1)) * 300;
    return { x: rtl ? 320 - x : x, y: y(value) };
  });
  const activePoint = active && points[months.indexOf(active)];
  return (
    <section className="capacity-outlook">
      <h2>{t("12-month outlook")}</h2>
      <p className="fs-muted">
        {t(
          "Monthly income minus expenses. Extra income can lift the line; larger bills can pull it down.",
        )}
      </p>
      <svg
        className="capacity-trend"
        viewBox="0 0 320 104"
        role="img"
        aria-label={
          active && !hidden
            ? t("Monthly income minus expenses. {month}: {balance}", {
                month: monthLabel(active.month, locale),
                balance: appMoney(active.income - active.expenses, "AED", false, language)
                  .accessible,
              })
            : t("Monthly income minus expenses in UAE dirhams")
        }
      >
        <line x1="10" x2="310" y1={y(0)} y2={y(0)} className="capacity-trend-zero" />
        <polyline points={points.map((point) => point.x + "," + point.y).join(" ")} />
        {activePoint && <circle cx={activePoint.x} cy={activePoint.y} r="4" />}
      </svg>
      <p className="fs-muted">
        <Dirham />
        <span className="sr-only"> {t("UAE dirhams")}</span>
        {" · "}
        {t("Select a month to see the amounts.")}
      </p>
      {!hidden && (
        <ul className="sr-only">
          {months.map(({ month, income, expenses }) => (
            <li key={month}>
              {t("{month}: {income} income, {expenses} expenses", {
                month: monthLabel(month, locale),
                income: appMoney(income, "AED", false, language).accessible,
                expenses: appMoney(expenses, "AED", false, language).accessible,
              })}
            </li>
          ))}
        </ul>
      )}
      <label className="capacity-month">
        <span>{t("Month")}</span>
        <select
          value={active?.month ?? ""}
          onChange={(event) => setSelected(event.currentTarget.value)}
        >
          <option value="">{t("Select a month")}</option>
          {months.map(({ month }) => (
            <option key={month} value={month}>
              {monthLabel(month, locale)}
            </option>
          ))}
        </select>
      </label>
      {active && (
        <div className="capacity-chart-detail" aria-live="polite">
          <strong>{monthLabel(active.month, locale)}</strong>
          <span data-budget-tone="income">
            {t("Money in")} <AmountText value={active.income} />
          </span>
          <span data-budget-tone="expense">
            {t("Expenses")} <AmountText value={active.expenses} />
          </span>
          <span data-budget-tone={active.income >= active.expenses ? "surplus" : "expense"}>
            {t(active.income >= active.expenses ? "Estimated surplus" : "Estimated shortfall")}{" "}
            <AmountText value={Math.abs(active.income - active.expenses)} />
          </span>
        </div>
      )}
    </section>
  );
}
