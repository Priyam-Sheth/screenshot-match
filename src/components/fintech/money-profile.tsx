import { useCallback, useId, useState, type ReactNode } from "react";
import { useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { AmountText, Button, Sheet } from "@/components/ui/app-kit";
import { Dirham } from "@/components/ui/dirham";
import { useCopy, useLanguage } from "@/i18n/language";
import {
  defaultProfile,
  goalEquivalent,
  horizonYears,
  investingSteps,
  mixes,
  newProfile,
  outcomeRates,
  profileOutcomes,
  profileSteps,
  profileUnderstanding,
  recommendPlan,
  willingnessStepComplete,
  type ProfileAnswers,
  type ProfileFacts,
  type ProfileStep,
} from "@/lib/money-profile/rules";
import { gregorianDate } from "@/lib/uae-dates";
import { useAppStore, useWallet } from "@/state/store";
import { Action, Screen } from "./shared";
import { MoneyProfileCopy } from "./money-profile-copy";
import { signedPercent, spokenPercent } from "@/lib/format/percent";
import {
  BudgetOutlook,
  CapacityAnalysis,
  CapacityQuestions,
  CapacityResult,
} from "./money-profile-capacity";
import { estimateBudget } from "@/lib/money-profile/budget";
import { InvestingNext } from "./money-profile-next";
import { PropertyDetails } from "./money-profile-property";
import "./money-profile.css";

const root = "/app/profile/money-profile";
const stepNames = {
  found: "What we found",
  situation: "Your situation",
  goal: "Your goal",
  outcomes: "Ups and downs",
  understanding: "What you know",
  preferences: "How you like it",
} as const;
const stability = {
  steady: "Very steady",
  fine: "Probably fine",
  "could-change": "It could change",
  changing: "It is changing (contract ending, job search)",
};
const dependants = {
  self: "Just me",
  uae: "Family with me in the UAE",
  abroad: "Family abroad",
  other: "Someone else",
};
const goals = {
  safety: "A safety cushion",
  home: "A home (in the UAE or back home)",
  education: "Children’s education",
  retire: "Retiring, here or at home",
  grow: "Growing long-term, no fixed goal",
  unsure: "Not sure yet",
};
const horizons = {
  short: "Within 1 year",
  medium: "1–3 years",
  long: "3–7 years",
  extended: "7+ years",
};
const staying = { yes: "Yes", no: "Probably not", unsure: "Don’t know" };
const currencies = {
  AED: "Dirham",
  INR: "Indian rupee",
  PKR: "Pakistani rupee",
  USD: "US dollar",
  EUR: "Euro",
  GBP: "British pound",
};
const goalCurrencyChoices = {
  AED: "Dirham",
  INR: "Indian rupee",
  PKR: "Pakistani rupee",
  other: "Other currency",
};
const otherCurrencies = ["USD", "EUR", "GBP"] as const;
const reactions = {
  "sell-all": "Sell everything",
  "sell-some": "Sell some",
  wait: "Wait it out",
  buy: "Invest more",
};
const experience = {
  bank: "Bank savings",
  gold: "Gold",
  funds: "Funds or ETFs",
  shares: "Individual shares",
  crypto: "Crypto",
  property: "Property",
  none: "None yet",
};
const halalChoices = { yes: "Yes", no: "No", later: "Ask me later" };
const firstAnswers = {
  0: "It drops a little, not to zero",
  1: "It all goes to zero",
  2: "It stays the same",
};
const secondAnswers = {
  0: "Nothing is guaranteed. It could fall.",
  1: "It should grow 12% again",
  2: "It can’t lose money next year",
};

function Effect({ why, change }: { why: string; change?: string | undefined }) {
  const t = useCopy();
  return (
    <div className="money-profile-effect">
      <p>
        <strong>{t("Why we ask")}</strong> {t(why)}
      </p>
      {change && (
        <p role="status">
          <strong>{t("This changes:")}</strong> {t(change)}
        </p>
      )}
    </div>
  );
}

function Choices<Key extends string>({
  title,
  options,
  value,
  onChange,
  multi,
}: {
  title: ReactNode;
  options: Record<Key, string>;
  value: Key | Key[] | undefined;
  onChange: (choice: Key) => void;
  multi?: boolean;
}) {
  const id = useId();
  const t = useCopy();
  return (
    <fieldset className="money-profile-choices">
      <legend>{typeof title === "string" ? t(title) : title}</legend>
      {(Object.keys(options) as Key[]).map((key) => (
        <label key={key}>
          <input
            type={multi ? "checkbox" : "radio"}
            name={id}
            value={key}
            checked={Array.isArray(value) ? value.includes(key) : value === key}
            onChange={() => onChange(key)}
          />
          <span>{t(options[key])}</span>
        </label>
      ))}
    </fieldset>
  );
}

function MoneyQuestion({ message, amounts }: { message: string; amounts: number[] }) {
  const t = useCopy();
  return t(message)
    .split(/(\{\d+\})/)
    .map((part, index) => {
      const key = /^\{(\d+)\}$/.exec(part)?.[1];
      const amount = key === undefined ? undefined : amounts[Number(key)];
      return amount === undefined ? part : <AmountText key={index} value={amount} />;
    });
}

function toggle<Key extends string>(selected: Key[] = [], choice: Key, none: Key) {
  return selected.includes(choice)
    ? selected.filter((item) => item !== choice)
    : choice === none
      ? [none]
      : [...selected.filter((item) => item !== none), choice];
}

function FactList({
  answers,
  edit,
}: {
  answers: ProfileAnswers;
  edit?: (key: keyof ProfileFacts) => void;
}) {
  const { facts } = answers;
  const t = useCopy();
  const language = useLanguage();
  const date = (value: string) =>
    gregorianDate(value, language, { weekday: undefined, year: undefined });
  const rows: { key: keyof ProfileFacts; label: string; value: ReactNode; confidence: string }[] = [
    {
      key: "salary",
      label: "Monthly salary",
      value: (
        <>
          <AmountText value={facts.salary} /> · {t("Day {day} via WPS", { day: facts.payday })}
        </>
      ),
      confidence: "Confirmed",
    },
    {
      key: "rent",
      label: "Rent",
      value: (
        <>
          <AmountText value={facts.rent} /> ·{" "}
          {facts.rentCheques
            ? t("Yearly in {count} cheques", { count: facts.rentCheques })
            : t("Each month")}{" "}
          {facts.rentNext && facts.rentDue ? (
            <small>
              {t("Next cheque")} <AmountText value={facts.rentNext} /> · {date(facts.rentDue)}
            </small>
          ) : null}
        </>
      ),
      confidence: "Confirmed",
    },
    ...(facts.schoolNext && facts.schoolDue
      ? [
          {
            key: "schoolNext" as const,
            label: "School fees, term 2",
            value: (
              <>
                <AmountText value={facts.schoolNext} /> · {date(facts.schoolDue)}
              </>
            ),
            confidence: "Confirmed",
          },
        ]
      : []),
    {
      key: "family",
      label: facts.rentCheques ? "Money to Kochi" : "Money to Lahore",
      value: (
        <>
          <AmountText value={facts.family} /> · {t("Each month")}
        </>
      ),
      confidence: "Likely",
    },
    {
      key: "usualBills",
      label: "Usual bills",
      value: (
        <>
          <AmountText value={facts.usualBills} /> · {t("Each month")}
        </>
      ),
      confidence: "Likely",
    },
    {
      key: "cushionMonths",
      label: "Savings cushion",
      value: t("{months} months of costs", { months: facts.cushionMonths }),
      confidence: "Calculated",
    },
  ];
  return (
    <ul className="money-profile-facts">
      {rows.map(({ key, label, value, confidence }) => (
        <li key={key}>
          <div>
            <strong>{t(label)}</strong>
            <div>{value}</div>
            <small>
              {t(
                answers.source === "manual" || answers.edited?.includes(key)
                  ? "Entered by you"
                  : confidence,
              )}
            </small>
          </div>
          {edit && (
            <Button
              variant="text"
              aria-label={`${t("Edit")} · ${t(label)}`}
              onClick={() => edit(key)}
            >
              {t("Edit")}
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}

function Found({
  answers,
  patch,
}: {
  answers: ProfileAnswers;
  patch: (update: Partial<ProfileAnswers>) => void;
}) {
  const t = useCopy();
  const [field, setField] = useState<keyof ProfileFacts | null>(null);
  const [input, setInput] = useState("");
  const cushion = field === "cushionMonths";
  const number = Number(input);
  const valid =
    input.trim() !== "" &&
    Number.isFinite(number) &&
    number >= 0 &&
    number <= (cushion ? 120 : 10_000_000) &&
    (field !== "salary" || number > 0);
  return (
    <>
      <p>
        {t(
          "With your consent, a connected bank could share this through AlTareq. Review or edit these demo amounts.",
        )}
      </p>
      <FactList
        answers={answers}
        edit={(key) => {
          setField(key);
          setInput(String(Number(answers.facts[key] ?? 0) / (key === "cushionMonths" ? 1 : 100)));
        }}
      />
      <Effect
        why="These amounts help us estimate how much is left after regular expenses."
        change="Your facts set aside money for bills and family first."
      />
      <Sheet
        title="Edit a fact"
        open={field !== null}
        onOpenChange={(open) => {
          if (!open) setField(null);
        }}
      >
        <label className="money-profile-field">
          {cushion ? (
            t("Months of costs")
          ) : (
            <span>
              {t("Amount")} <Dirham />
              <span className="sr-only"> {t("UAE dirhams")}</span>
            </span>
          )}
          <input
            type="number"
            min={0}
            step={cushion ? 0.1 : 0.01}
            inputMode="decimal"
            value={input}
            onChange={(event) => setInput(event.currentTarget.value)}
          />
        </label>
        <Button
          disabled={!valid}
          onClick={() => {
            if (!field || !valid) return;
            patch({
              facts: { ...answers.facts, [field]: cushion ? number : Math.round(number * 100) },
              edited: [...new Set([...(answers.edited ?? []), field])],
            });
            setField(null);
          }}
        >
          {t("Save")}
        </Button>
      </Sheet>
    </>
  );
}

function GoalQuestions({ answers, patch }: QuestionProps) {
  const t = useCopy();
  const currency = answers.currency;
  const other = currency === "USD" || currency === "EUR" || currency === "GBP";
  return (
    <>
      <Choices
        title="What is this money for?"
        options={goals}
        value={answers.goal}
        onChange={(value) => patch({ goal: value })}
      />
      <Effect
        why="Knowing what the money is for helps you check the plan against your priorities."
        change={answers.goal && "We show this goal with your plan."}
      />
      <Choices
        title="When might you need it?"
        options={horizons}
        value={answers.horizon}
        onChange={(value) => patch({ horizon: value })}
      />
      <Effect
        why="Money needed soon shouldn’t swing in value."
        change={
          answers.horizon &&
          (horizonYears[answers.horizon] < 3
            ? "We suggest Safety instead of share funds for money needed within 3 years."
            : "We show possible outcomes for your time frame.")
        }
      />
      <Choices
        title="Do you expect to still live in the UAE then?"
        options={staying}
        value={answers.staying}
        onChange={(value) => patch({ staying: value })}
      />
      <Effect
        why="A move can change when and where you need your savings."
        change={answers.staying && "We save this with your goal so you can review it later."}
      />
      <Choices
        title="Which currency will you spend it in?"
        options={goalCurrencyChoices}
        value={other ? "other" : currency}
        onChange={(value) => patch({ currency: value === "other" ? "USD" : value })}
      />
      {other && (
        <label className="money-profile-field">
          {t("Choose a currency")}
          <select
            value={currency}
            onChange={(event) =>
              patch({
                currency:
                  otherCurrencies.find((item) => item === event.currentTarget.value) ?? "USD",
              })
            }
          >
            {otherCurrencies.map((item) => (
              <option key={item} value={item}>
                {t(currencies[item])}
              </option>
            ))}
          </select>
        </label>
      )}
      <Effect
        why="Exchange rates can change what a dirham buys in another currency."
        change={answers.currency && "We show your goal in the currency you’ll spend."}
      />
    </>
  );
}

function OutcomePicker({
  answers,
  patch,
  grow,
  adjusted,
}: QuestionProps & { grow: number; adjusted: boolean }) {
  const t = useCopy();
  const language = useLanguage();
  const id = useId();
  return (
    <>
      <fieldset className="money-profile-outcomes" data-outcome-picker>
        <legend>{t("Which outcome could you live with?")}</legend>
        <div className="money-profile-outcome-grid">
          {profileOutcomes(grow, answers.horizon).map(({ mix, paid, bad, typical }) => (
            <label key={mix}>
              <input
                type="radio"
                name={id}
                value={mix}
                checked={answers.mix === mix}
                onChange={() => patch({ mix, mixOverride: undefined })}
              />
              <strong>{t(mix)}</strong>
              <span className="money-profile-range" aria-hidden="true">
                <i
                  style={{
                    inlineSize: `${typical ? Math.max(12, Math.round((bad / typical) * 100)) : 100}%`,
                  }}
                />
              </span>
              <span>
                {t("Paid in")} <AmountText value={paid} />
              </span>
              <span>
                {t("If the last year is bad")}{" "}
                <span className="sr-only">
                  {spokenPercent(outcomeRates[mix].bad * 100, t("1 year"), language)}
                </span>
                <bdi className="fs-market-loss" dir="ltr" aria-hidden="true">
                  {signedPercent(outcomeRates[mix].bad * 100)}
                </bdi>{" "}
                <AmountText value={bad} />
              </span>
              <span>
                {t("Typical value")}{" "}
                <span className="sr-only">
                  {spokenPercent(outcomeRates[mix].typical * 100, t("1 year"), language)}
                </span>
                <bdi className="fs-market-gain" dir="ltr" aria-hidden="true">
                  {signedPercent(outcomeRates[mix].typical * 100)}
                </bdi>{" "}
                <small aria-hidden="true">{t("per year")}</small> <AmountText value={typical} />
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="fs-muted">{t("Illustrative, not a forecast. Investing can lose money.")}</p>
      <Effect
        why="Seeing real numbers is more honest than asking how brave you are."
        change={answers.mix && "Your comfort with a loss sets the mix."}
      />
      <CalculationSheet />
      <Choices
        title={
          <MoneyQuestion
            message="Say your investments are worth {0}. A month later they’re worth {1}. What would you most likely do?"
            amounts={[1_000_000, 800_000]}
          />
        }
        options={reactions}
        value={answers.reaction}
        onChange={(value) => patch({ reaction: value, mixOverride: undefined })}
      />
      <Effect
        why="What you might do after a drop helps us check the mix you chose."
        change={answers.reaction && "We suggest a steadier mix if you would sell after a loss."}
      />
      {adjusted && (
        <div className="money-profile-callout">
          <p role="status">
            {t(
              answers.mix === "Growth" && answers.reaction === "sell-all"
                ? "You chose Growth, but you’d sell after a drop. We’ve set Balanced, so a bad month doesn’t push you into selling at a loss. You can change it."
                : "Your answer points to a steadier mix. We’ll use that unless you change it.",
            )}
          </p>
          <Button variant="text" onClick={() => patch({ mixOverride: answers.mix })}>
            {t("Keep my chosen mix")}
          </Button>
        </div>
      )}
      {answers.mixOverride && <p role="status">{t("You kept your chosen mix.")}</p>}
    </>
  );
}

type QuestionProps = { answers: ProfileAnswers; patch: (update: Partial<ProfileAnswers>) => void };

function Understanding({ answers, patch }: QuestionProps) {
  const t = useCopy();
  return (
    <>
      <Choices
        title="Which of these have you put your own money into?"
        options={experience}
        value={answers.experience}
        multi
        onChange={(value) => patch({ experience: toggle(answers.experience, value, "none") })}
      />
      <Effect
        why="One type of investment can work differently from another."
        change={
          answers.experience?.length
            ? "We show more context for products you haven’t used."
            : undefined
        }
      />
      <Choices
        title={
          <MoneyQuestion
            message="You put {0} into a fund that owns 500 companies. One goes bankrupt. What happens to your money?"
            amounts={[100_000]}
          />
        }
        options={firstAnswers}
        value={
          answers.diversification === undefined
            ? undefined
            : (String(answers.diversification) as "0" | "1" | "2")
        }
        onChange={(value) => patch({ diversification: Number(value) })}
      />
      {Boolean(answers.diversification) && (
        <p className="money-profile-callout" role="status">
          {t("One company can lose its value. Your fund still holds the other companies.")}
        </p>
      )}
      <Effect
        why="A real example shows whether you know how a fund spreads risk."
        change={
          answers.diversification !== undefined
            ? "Your answer helps us decide what to explain before an order."
            : undefined
        }
      />
      <Choices
        title="A fund grew 12% last year. What does that tell you about next year?"
        options={secondAnswers}
        value={
          answers.pastReturns === undefined
            ? undefined
            : (String(answers.pastReturns) as "0" | "1" | "2")
        }
        onChange={(value) => patch({ pastReturns: Number(value) })}
      />
      {Boolean(answers.pastReturns) && (
        <p className="money-profile-callout" role="status">
          {t("A fund’s past return tells you what happened then. It can still fall next year.")}
        </p>
      )}
      <Effect
        why="Brokers have to check that you understand a product before you buy it. A real example is fairer than ticking ‘expert’."
        change={
          profileUnderstanding(answers).complete
            ? profileUnderstanding(answers).needsExplanation
              ? "We’ll explain this again before your first order."
              : "Your answers help us decide which explanations to show."
            : undefined
        }
      />
    </>
  );
}

function Preferences({ answers, patch }: QuestionProps) {
  return (
    <>
      <Choices
        title="Only show Sharia-screened investments?"
        options={halalChoices}
        value={answers.halal}
        onChange={(value) => patch({ halal: value })}
      />
      <Effect
        why="You decide whether your investments should be screened."
        change={answers.halal && "Your choice filters the investments we show you."}
      />
    </>
  );
}

export function CalculationSheet() {
  const t = useCopy();
  return (
    <Sheet
      title="How we calculated this"
      trigger={<Button variant="secondary">{t("How we calculated this")}</Button>}
    >
      <ul className="money-profile-rules">
        {[
          "Below your cushion target, we suggest putting 1–2% of your pay in Grow. At your target, we suggest 3–5%.",
          "With 6 months of costs saved and at least 5 years to invest, you can choose up to 15%.",
          "If your income is changing, Grow starts at zero until your cushion reaches the target.",
          "For money needed in under 3 years we suggest Safety. Your comfort sets the mix and your answers guide our explanations.",
          "You can change a suggested amount or pause investing whenever you want.",
        ].map((line) => (
          <li key={line}>{t(line)}</li>
        ))}
      </ul>
      <p>
        {t(
          "We add the monthly contribution at the end of each month. The bad year replaces the final year’s rate. These examples exclude fees and taxes.",
        )}
      </p>
      <dl>
        {mixes.map((mix) => (
          <div key={mix} className="fs-detail-line">
            <dt>{t(mix)}</dt>
            <dd>
              <bdi dir="ltr">{signedPercent(outcomeRates[mix].bad * 100)}</bdi> {t("Bad year")} ·{" "}
              <bdi dir="ltr">{signedPercent(outcomeRates[mix].typical * 100)}</bdi>{" "}
              {t("Typical year")}
            </dd>
          </div>
        ))}
      </dl>
      <p className="fs-muted">{t("Illustrative, not a forecast. Investing can lose money.")}</p>
    </Sheet>
  );
}

export function MoneyProfileScreen() {
  const { consent } = useSearch({ strict: false });
  return <MoneyProfileCopy>{consent ? <ProfileConsent /> : <ProfileEditor />}</MoneyProfileCopy>;
}

function ProfileConsent() {
  const t = useCopy();
  return (
    <Screen title="Build your money profile" back="/app/home">
      <div className="fs-block">
        <p>{t("The questionnaire takes about 5 minutes.")}</p>
        <p>{t("Your answers help us understand your goals and tailor the guidance you see.")}</p>
        <p className="fs-muted">
          {t(
            "In this prototype, your answers stay in this browser session. They are used only to tailor your experience and recommendations.",
          )}
        </p>
      </div>
      <div className="fs-actions">
        <Action to={root + "/found"}>Continue</Action>
        <Action to="/app/home" secondary>
          {t("Cancel, don’t share my information")}
        </Action>
      </div>
    </Screen>
  );
}

function ProfileEditor() {
  const { profileStep } = useParams({ strict: false });
  const { edit, order } = useSearch({ strict: false });
  const navigate = useNavigate();
  const story = useAppStore((state) => state.story);
  const day = useAppStore((state) => state.demoNow);
  const profile = useAppStore((state) => state.moneyProfiles[state.story]);
  const put = useAppStore((state) => state.patchMoneyProfile);
  const save = useAppStore((state) => state.saveMoneyProfile);
  const seen = useWallet();
  const t = useCopy();
  const step = profileSteps.find((key) => key === profileStep);
  const answer = profile?.draft ?? profile?.saved ?? newProfile(story);
  const patch = (update: Partial<ProfileAnswers>) => put({ draft: { ...answer, ...update } });
  const recommendation = recommendPlan(story, answer, seen.receivedSalary);
  const go = useCallback(
    (next: ProfileStep | "capacity-analysis" | "capacity-result") =>
      void navigate({
        to: "/app/profile/money-profile/$profileStep",
        params: { profileStep: next },
        replace: next === "capacity-result",
        search: { ...(edit === true ? { edit } : {}), ...(order ? { order } : {}) },
      }),
    [navigate, edit, order],
  );
  const showCapacityResult = useCallback(() => go("capacity-result"), [go]);
  if (profileStep === "capacity-analysis" || profileStep === "capacity-result") {
    const analyzing = profileStep === "capacity-analysis";
    return (
      <Screen
        title={analyzing ? "Analyzing your budget" : "Your budget at a glance"}
        back={root + "/situation" + (edit ? "?edit=true" : "")}
        className="money-profile-screen capacity-screen"
      >
        {!answer.budget || !answer.budgetDay ? (
          <Button onClick={() => go("situation")}>{t("Your situation")}</Button>
        ) : analyzing ? (
          <CapacityAnalysis complete={showCapacityResult} />
        ) : (
          <CapacityResult
            facts={answer.facts}
            answers={answer.budget}
            day={answer.budgetDay}
            onContinue={() => {
              if (edit) {
                save(answer);
                void navigate({ to: "/app/profile/money-profile" });
              } else go("goal");
            }}
            onHome={() => void navigate({ to: "/app/home" })}
          />
        )}
      </Screen>
    );
  }
  if (profile?.saved && profileStep?.startsWith("property-")) {
    return <PropertyDetails id={profileStep.slice("property-".length)} profile={profile.saved} />;
  }
  const nextScreen = investingSteps.find((item) => item === profileStep);
  const publicPreviewSteps = [
    "invest-modes",
    "workspace",
    "ai-brief",
    "analyst-desk",
    "support-type",
    "managers",
    "manager-contact",
  ];
  if (nextScreen && (profile?.saved || publicPreviewSteps.includes(nextScreen)))
    return <InvestingNext key={nextScreen} step={nextScreen} profile={profile ?? {}} />;
  const result = () => void navigate({ to: "/app/profile/money-profile" });
  const home = () => void navigate({ to: "/app/home" });
  if (!step) return <MoneyProfileResult />;
  const index = profileSteps.indexOf(step);
  const capacityStep = step === "found" || step === "situation";
  const advance = () => {
    if (!willingnessStepComplete(step, answer)) return;
    const updated =
      step === "found"
        ? {
            ...answer,
            source: answer.source ?? ("tarif-demo" as const),
            capturedOn: answer.capturedOn ?? day,
          }
        : answer;
    if (step === "found" && !edit) {
      put({ draft: updated });
      go("situation");
      return;
    }
    if (order && step === "understanding") {
      if (profile?.saved) put({ saved: updated, draft: undefined });
      else put({ draft: updated });
      void navigate({
        to: "/app/invest/order/$ticker/$side",
        params: { ticker: order, side: "buy" },
      });
    } else if (edit) {
      save(updated);
      result();
    } else if (step === "preferences") {
      const firstMissing = profileSteps
        .slice(2)
        .find((item) => !willingnessStepComplete(item, updated));
      if (firstMissing) {
        go(firstMissing);
        return;
      }
      save(updated);
      put({ resumeAt: undefined, investmentDecision: undefined });
      result();
    } else {
      const next = profileSteps[index + 1];
      if (next) go(next);
    }
  };
  const blocked = !willingnessStepComplete(step, answer);
  return (
    <Screen
      title={stepNames[step]}
      back={
        order
          ? `/app/invest/asset/${order}`
          : edit
            ? root
            : index
              ? `${root}/${step === "goal" && answer.budgetDay ? "capacity-result" : profileSteps[index - 1]}`
              : "/app/profile"
      }
      className="money-profile-screen capacity-screen"
    >
      {capacityStep && (
        <div
          className="capacity-dots"
          role="img"
          aria-label={t("Step {step} of 2", { step: step === "found" ? 1 : 2 })}
        >
          <span data-active={step === "found"} />
          <span data-active={step === "situation"} />
          <strong>{t("Step {step} of 2", { step: step === "found" ? 1 : 2 })}</strong>
        </div>
      )}
      {!capacityStep && !order && !edit && (
        <div
          className="capacity-dots"
          role="img"
          aria-label={t("Step {step} of 4", { step: index - 1 })}
        >
          {profileSteps.slice(2).map((item) => (
            <span key={item} data-active={item === step} />
          ))}
          <strong>{t("Step {step} of 4", { step: index - 1 })}</strong>
        </div>
      )}
      {step === "found" && <Found answers={answer} patch={patch} />}
      {step === "situation" && (
        <>
          <Choices
            title="How steady does your income feel for the next 12 months?"
            options={stability}
            value={answer.stability}
            onChange={(value) => patch({ stability: value })}
          />
          <Choices
            title="Who relies on this income?"
            options={dependants}
            value={answer.dependants}
            multi
            onChange={(value) => {
              const current = answer.dependants ?? [];
              patch({
                dependants: current.includes(value)
                  ? current.filter((item) => item !== value)
                  : value === "self"
                    ? ["self"]
                    : [...current.filter((item) => item !== "self"), value],
              });
            }}
          />
          <CapacityQuestions
            answers={answer.budget ?? {}}
            day={answer.budgetDay ?? day}
            change={(budget) => patch({ budget })}
            submit={() => {
              const school = seen.bigPayments.find(
                ({ kind, due }) => kind === "school" && due === answer.facts.schoolDue,
              );
              patch({
                budget: answer.budget ?? {},
                budgetDay: answer.budgetDay ?? day,
                stability: answer.stability ?? defaultProfile(story).stability,
                facts: {
                  ...answer.facts,
                  schoolSetAside: answer.facts.schoolSetAside ?? school?.balance ?? 0,
                },
              });
              go("capacity-analysis");
            }}
          />
        </>
      )}
      {step === "goal" && <GoalQuestions answers={answer} patch={patch} />}
      {step === "outcomes" && (
        <OutcomePicker
          answers={answer}
          patch={patch}
          grow={recommendation.plan.grow || recommendation.suggestedGrow}
          adjusted={recommendation.adjusted}
        />
      )}
      {step === "understanding" && <Understanding answers={answer} patch={patch} />}
      {step === "preferences" && <Preferences answers={answer} patch={patch} />}
      {step !== "situation" && (
        <div className="money-profile-actions">
          <Button disabled={blocked} onClick={() => advance()}>
            {t(
              edit
                ? "Save changes"
                : step === "preferences"
                  ? "See your money profile"
                  : "Continue",
            )}
          </Button>
          {!capacityStep && !order && !edit && (
            <>
              <Button
                variant="secondary"
                onClick={() => {
                  put({ draft: answer, resumeAt: step });
                  home();
                }}
              >
                {t("Save for later")}
              </Button>
            </>
          )}
        </div>
      )}
    </Screen>
  );
}

function MoneyProfileResult() {
  const t = useCopy();
  const language = useLanguage();
  const navigate = useNavigate();
  const story = useAppStore((state) => state.story);
  const profile = useAppStore((state) => state.moneyProfiles[state.story]);
  const put = useAppStore((state) => state.patchMoneyProfile);
  const save = useAppStore((state) => state.saveMoneyProfile);
  const signed = useAppStore((state) => state.preapprovals[state.story]);
  const wallet = useWallet();
  const saved = profile?.saved;
  const restart = () => {
    put({ draft: newProfile(story), resumeAt: undefined });
    void navigate({
      to: "/app/profile/money-profile/$profileStep",
      params: { profileStep: "found" },
    });
  };
  if (profile?.draft && profile.resumeAt)
    return (
      <Screen title="Your money profile" back="/app/home" className="money-profile-screen">
        <p>{t("Your answers are saved in this session.")}</p>
        <Action to={root + "/" + profile.resumeAt}>{t("Resume questionnaire")}</Action>
      </Screen>
    );
  if (!saved)
    return (
      <Screen
        title="Your money profile"
        back="/app/profile"
        className="money-profile-screen profile-complete"
      >
        <p>{t("Start with what matters to you. You can change any answer later.")}</p>
        <Button
          onClick={() => {
            if (!profile?.draft) put({ draft: newProfile(story) });
            void navigate({
              to: "/app/profile/money-profile/$profileStep",
              params: { profileStep: "found" },
            });
          }}
        >
          {t("Build your money profile")}
        </Button>
      </Screen>
    );
  const computed = recommendPlan(story, saved, wallet.receivedSalary);
  const date = (value: string) =>
    gregorianDate(value, language, { weekday: undefined, year: undefined });
  const money = computed.plan.grow * (saved.horizon ? horizonYears[saved.horizon] : 1) * 12;
  const currency = saved.currency ?? "AED";
  const targetCurrency =
    currency !== "AED" &&
    new Intl.NumberFormat(language === "ar" ? "ar-AE-u-nu-latn" : "en-IN", {
      maximumFractionDigits: 2,
      minimumFractionDigits: 2,
    }).format(goalEquivalent(money, currency) / 100);
  const goEdit = (key: ProfileStep) => {
    put({ draft: saved });
    void navigate({
      to: "/app/profile/money-profile/$profileStep",
      params: { profileStep: key },
      search: { edit: true },
    });
  };
  const edit = (key: ProfileStep) => (
    <Button
      variant="text"
      aria-label={`${t("Edit")} · ${t(stepNames[key])}`}
      onClick={() => goEdit(key)}
    >
      {t("Edit")}
    </Button>
  );
  const understanding = profileUnderstanding(saved);
  const cards = [
    {
      key: "situation",
      title: t(
        computed.capacity === "low"
          ? "Ability to take a loss: Low for now"
          : computed.capacity === "limited"
            ? "Ability to take a loss: Limited for now"
            : "Ability to take a loss: More room",
      ),
      detail: (
        <>
          {t("Your cushion covers {months} months of costs. Your target is {target} months.", {
            months: saved.facts.cushionMonths,
            target: computed.target,
          })}{" "}
          {saved.facts.rentNext && saved.facts.rentDue ? (
            <>
              {t("Your next rent cheque is")} <AmountText value={saved.facts.rentNext} /> ·{" "}
              {date(saved.facts.rentDue)}.
            </>
          ) : saved.facts.schoolNext && saved.facts.schoolDue ? (
            <>
              {t("School fees due")} <AmountText value={saved.facts.schoolNext} /> ·{" "}
              {date(saved.facts.schoolDue)}.
            </>
          ) : null}
        </>
      ),
    },
    {
      key: "goal",
      title: t("Goal: {goal}", {
        goal: t(
          saved.goal === "home" && saved.currency === "INR"
            ? "A home in Kochi"
            : saved.goal
              ? goals[saved.goal]
              : "Not sure yet",
        ),
      }),
      detail: (
        <>
          {saved.horizon ? t(horizons[saved.horizon]) : t("Time frame not set")} ·{" "}
          {t(currencies[currency])}
          {targetCurrency && (
            <>
              <br />
              <AmountText value={money} /> ·{" "}
              <bdi dir="ltr">
                {currency === "INR" || currency === "PKR" ? "₹" : `${currency} `}
                {targetCurrency}
              </bdi>
              <br />
              {t(
                "Illustrative conversion of total contributions. Exchange rates can change what you can spend.",
              )}
            </>
          )}
        </>
      ),
    },
    {
      key: "outcomes",
      title: t("Comfort with ups and downs: {mix}", { mix: t(computed.mix) }),
      detail:
        saved.mix && saved.reaction
          ? t("You chose {mix}. Your response to a drop: {reaction}.", {
              mix: t(saved.mix),
              reaction: t(reactions[saved.reaction]),
            })
          : t("We use Steady until you choose a mix."),
    },
    {
      key: "understanding",
      title: t(
        understanding.needsExplanation
          ? "Understanding: New to funds"
          : "Understanding: Fund basics",
      ),
      detail: t(
        understanding.needsExplanation
          ? "We’ll explain this again before your first order."
          : "You’ve used funds and answered both checks correctly.",
      ),
    },
  ] as const;
  const selection = (value: string | undefined) => t(value ?? "Not answered");
  return (
    <Screen
      title="Your money profile"
      back="/app/profile"
      className="money-profile-screen profile-complete"
    >
      <section className="investment-profile-intro profile-complete-card">
        <p className="fs-muted" role="status">
          {t("Profile saved. Thanks for completing it.")}
        </p>
        <h2>{t("{mix} profile", { mix: t(computed.mix) })}</h2>
        <p>
          {t(
            {
              Steady: "You prefer smaller swings and a more cautious approach.",
              Balanced: "You’re comfortable with some ups and downs to pursue longer-term growth.",
              Growth: "You’re comfortable with larger swings in pursuit of longer-term growth.",
            }[computed.mix],
          )}
        </p>
        <div className="money-profile-actions">
          <Action to={root + "/main-need"}>{t("Explore investing now")}</Action>
          <Button
            variant="secondary"
            onClick={() => {
              put({ investmentDecision: "later" });
              void navigate({ to: "/app/home" });
            }}
          >
            {t("Not today")}
          </Button>
        </div>
      </section>
      <ul className="money-profile-summary">
        {cards.map((card) => (
          <li key={card.key}>
            <div>
              <h2>{card.title}</h2>
              <p>{card.detail}</p>
            </div>
            {edit(card.key)}
          </li>
        ))}
      </ul>
      {saved.budget && saved.budgetDay && (
        <details className="investment-profile-details">
          <summary>{t("View budget outlook")}</summary>
          <BudgetOutlook
            months={estimateBudget(saved.facts, saved.budget, saved.budgetDay).cashFlowMonths}
          />
        </details>
      )}
      <details className="investment-profile-details">
        <summary>{t("View profile details")}</summary>
        <div>
          {saved.notYet && (
            <p className="money-profile-callout">
              {t("Grow is at zero. Switch it on whenever you’re ready.")}
            </p>
          )}
          {(signed || wallet.approved) && (
            <p className="fs-muted">
              {t(
                "Your signed plan stays as approved. Profile changes apply when you review a new plan.",
              )}
            </p>
          )}
          <Action to="/app/payday/review">What this means for your plan</Action>
          <section className="money-profile-section">
            <h2>{t("Data we read")}</h2>
            <p>
              {t(
                saved.source === "tarif-demo"
                  ? "Demo data"
                  : saved.source === "connected"
                    ? "AlTareq open finance · Demo data"
                    : saved.source === "manual"
                      ? "Entered by you"
                      : "Demo assumptions",
              )}
              {saved.capturedOn ? ` · ${date(saved.capturedOn)}` : ""}
            </p>
            <FactList answers={saved} edit={() => goEdit("found")} />
          </section>
          <section className="money-profile-section">
            <h2>{t("Your answers")}</h2>
            <ul className="money-profile-facts">
              <li>
                <div>
                  <strong>{t(stepNames.situation)}</strong>
                  <div>
                    {saved.budget && saved.budgetDay ? (
                      <>
                        {t("Estimated surplus")}
                        {" · "}
                        <AmountText
                          value={Math.max(
                            0,
                            estimateBudget(saved.facts, saved.budget, saved.budgetDay).balance,
                          )}
                        />
                      </>
                    ) : (
                      <>
                        {selection(saved.stability && stability[saved.stability])}
                        {" · "}
                        {saved.dependants?.map((key) => t(dependants[key])).join(" · ") ||
                          t("Not answered")}
                      </>
                    )}
                  </div>
                </div>
                {edit("situation")}
              </li>
              <li>
                <div>
                  <strong>{t(stepNames.goal)}</strong>
                  <div>
                    {selection(saved.goal && goals[saved.goal])} ·{" "}
                    {selection(saved.horizon && horizons[saved.horizon])} ·{" "}
                    {selection(saved.currency && currencies[saved.currency])}
                  </div>
                  <small>
                    {t("Staying in the UAE")} · {selection(saved.staying && staying[saved.staying])}
                  </small>
                </div>
                {edit("goal")}
              </li>
              <li>
                <div>
                  <strong>{t(stepNames.outcomes)}</strong>
                  <div>
                    {selection(saved.mix)} ·{" "}
                    {selection(saved.reaction && reactions[saved.reaction])}
                  </div>
                </div>
                {edit("outcomes")}
              </li>
              <li>
                <div>
                  <strong>{t(stepNames.understanding)}</strong>
                  <div>
                    {saved.experience?.map((key) => t(experience[key])).join(" · ") ||
                      t("Not answered")}
                  </div>
                  <small>
                    {selection(
                      saved.diversification === undefined
                        ? undefined
                        : firstAnswers[saved.diversification as keyof typeof firstAnswers],
                    )}{" "}
                    ·{" "}
                    {selection(
                      saved.pastReturns === undefined
                        ? undefined
                        : secondAnswers[saved.pastReturns as keyof typeof secondAnswers],
                    )}
                  </small>
                </div>
                {edit("understanding")}
              </li>
              <li>
                <div>
                  <strong>{t(stepNames.preferences)}</strong>
                  <div>{selection(saved.halal && halalChoices[saved.halal])}</div>
                </div>
                {edit("preferences")}
              </li>
            </ul>
          </section>
          <CalculationSheet />
          <Button variant="secondary" onClick={restart}>
            {t("Redo the profile")}
          </Button>
          {saved.source === "connected" && (
            <Sheet
              title="Disconnect salary account"
              trigger={<Button variant="text">{t("Disconnect salary account")}</Button>}
            >
              <p>
                {t(
                  "Salary, bills and transfers won’t refresh from AlTareq. You can edit the last values yourself. Your signed plan stays as approved.",
                )}
              </p>
              <Button
                onClick={() => {
                  save({ ...saved, source: "manual" });
                  put({ check: undefined });
                }}
              >
                {t("Disconnect salary account")}
              </Button>
            </Sheet>
          )}
        </div>
      </details>
    </Screen>
  );
}
