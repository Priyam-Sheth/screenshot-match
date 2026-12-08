import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Outcomes } from "@/components/foundation/outcomes";
import {
  Button,
  ExampleTag,
  Money,
  Sheet,
  SkipLink,
  Stepper,
} from "@/components/foundation/primitives";
import { TrustRows } from "@/components/foundation/trust-rows";
import { AppHelp } from "@/components/layouts/app-help";
import { AppShell } from "@/components/layouts/app-shell";
import { PhoneFrame } from "@/components/layouts/phone-frame";
import { useDemo } from "@/context/demo-context";
import { goals, horizons, type ArjunAnswers } from "@/data/arjun-questions";
import {
  arjunStarterRange,
  fundFor,
  scenarios,
  type HalalChoice,
  type Story,
} from "@/data/scenarios";
import { formatMoney } from "@/lib/money";
import { withStarterGrow } from "@/lib/plan";
import { track } from "@/lib/track";
import { FeeBlock } from "./parts";
import { usePlan } from "./use-plan";

const storyCards = [
  {
    story: "arjun",
    title: "Arjun · First plan",
    details: "29, QA engineer, Dubai. Wants to start investing. Worried about losing money.",
    to: "/app/arjun/trust",
  },
  {
    story: "farah",
    title: "Farah · Payday",
    details: "38, marketing manager, Dubai. Salary just landed. Family costs come first.",
    to: "/app/farah/connect",
  },
] as const;

export function ScenarioScreen({ helpOpen }: { helpOpen: boolean }) {
  const { updateSettings, resetDemo } = useDemo();
  const navigate = useNavigate();
  return (
    <PhoneFrame>
      <div className="tr-app-shell">
        <SkipLink />
        <header className="tr-app-topbar tr-scenario-topbar">
          <AppHelp defaultOpen={helpOpen} />
        </header>
        <main id="main-content" tabIndex={-1} className="tr-app-main tr-stack tr-scenario-main">
          <h1 className="tr-app-title">Choose a test scenario</h1>
          <p className="tr-caption-secondary">
            Prototype with illustrative data. Not an offer of financial services.
          </p>
          {storyCards.map(({ story, title, details, to }) => (
            <Button
              key={story}
              variant="secondary"
              className="tr-card tr-scenario-card"
              onClick={() => {
                updateSettings({ story });
                track("story_selected", { story });
                void navigate({ to });
              }}
            >
              <strong>{title}</strong>
              <span className="tr-caption-secondary">{details}</span>
            </Button>
          ))}
          <Button variant="text" className="tr-self-start" onClick={resetDemo}>
            Reset prototype
          </Button>
        </main>
      </div>
    </PhoneFrame>
  );
}

export function TrustScreen() {
  const { announce, updateSettings } = useDemo();
  useEffect(() => {
    track("trust_viewed", { story: "arjun" });
  }, []);
  return (
    <AppShell title="Trust">
      <div className="tr-stack">
        <h1 className="tr-app-title">Check us before you trust us</h1>
        <TrustRows
          registerAction={
            // TODO: Replace the placeholder with the CMA register URL at launch.
            <Button asChild variant="text" className="tr-self-start">
              <a
                href="#"
                onClick={(event) => {
                  event.preventDefault();
                  announce("Link available at launch");
                }}
              >
                Open CMA register
              </a>
            </Button>
          }
        />
        <Button asChild>
          <Link to="/app/arjun/questions" onClick={() => updateSettings({ story: "arjun" })}>
            Continue
          </Link>
        </Button>
      </div>
    </AppShell>
  );
}

const halalOptions = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "not sure", label: "Not sure yet" },
] as const;

export function QuestionsScreen() {
  const { settings, updateSettings } = useDemo();
  const { plan } = usePlan("arjun");
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<ArjunAnswers>({});
  const [halal, setHalal] = useState<HalalChoice>();
  const heading = useRef<HTMLHeadingElement>(null);
  const goal = answers.goal ?? settings.arjunAnswers.goal;
  const horizon = answers.horizon ?? settings.arjunAnswers.horizon;
  const halalAnswer = halal ?? (settings.arjunAnswers.horizon ? settings.halal : undefined);
  const questions = [
    {
      title: "What is this money for?",
      selected: goal,
      options: goals.map((option) => ({
        label: option,
        value: option,
        choose: () => setAnswers({ ...answers, goal: option }),
      })),
    },
    {
      title: "When might you need it?",
      selected: horizon,
      options: horizons.map((option) => ({
        label: option,
        value: option,
        choose: () => setAnswers({ ...answers, horizon: option }),
      })),
    },
    {
      title: "Halal investments only?",
      selected: halalAnswer,
      options: halalOptions.map(({ value, label }) => ({
        label,
        value,
        choose: () => setHalal(value),
      })),
    },
  ];
  const question = questions[step]!;
  const last = step === questions.length - 1;
  function changeStep(next: number) {
    setStep(next);
    requestAnimationFrame(() => heading.current?.focus());
  }
  function finish() {
    if (!goal || !horizon || !halalAnswer) return;
    const shortTerm = horizon === "Within a year";
    const wasShortTerm = settings.arjunAnswers.horizon === "Within a year";
    const grow = shortTerm ? 0 : scenarios.arjun.pots.grow;
    const next =
      shortTerm !== wasShortTerm && grow <= plan.pots.grow + plan.leftToSpend
        ? withStarterGrow(plan, grow)
        : plan;
    updateSettings({
      story: "arjun",
      halal: halalAnswer,
      arjunAnswers: { goal, horizon },
      drafts: { ...settings.drafts, arjun: next },
    });
    void navigate({ to: "/app/arjun/starter" });
  }
  return (
    <AppShell title="Questions">
      <form
        className="tr-stack"
        onSubmit={(event) => {
          event.preventDefault();
          if (last) finish();
          else if (question.selected) changeStep(step + 1);
        }}
      >
        <h1 id="question-title" ref={heading} tabIndex={-1} className="tr-app-title">
          {question.title}
        </h1>
        <p id="question-progress" className="tr-caption-secondary">
          Question {step + 1} of 3
        </p>
        <progress
          className="tr-question-progress"
          aria-labelledby="question-progress"
          value={step + 1}
          max={3}
          aria-valuenow={step + 1}
          aria-valuemin={0}
          aria-valuemax={3}
        />
        <div key={step} role="radiogroup" aria-labelledby="question-title" className="grid gap-2">
          {question.options.map(({ label, value, choose }) => (
            <label key={value} className="tr-card tr-radio-card">
              <input
                type="radio"
                name="answer"
                checked={question.selected === value}
                onChange={choose}
                aria-labelledby={`answer-${value.replaceAll(" ", "-")}`}
                aria-describedby={value === "not sure" ? "halal-helper" : undefined}
              />
              <span>
                <strong id={`answer-${value.replaceAll(" ", "-")}`}>{label}</strong>
                {value === "not sure" && (
                  <span id="halal-helper" className="tr-caption-secondary block">
                    We'll use a Sharia-screened fund until you decide.
                  </span>
                )}
              </span>
            </label>
          ))}
        </div>
        <div className="tr-actions">
          {step === 0 ? (
            <Button asChild variant="secondary">
              <Link to="/app/arjun/trust">Back</Link>
            </Button>
          ) : (
            <Button type="button" variant="secondary" onClick={() => changeStep(step - 1)}>
              Back
            </Button>
          )}
          <Button type="submit" disabled={!question.selected}>
            {last ? "See my starter plan" : "Next"}
          </Button>
        </div>
      </form>
    </AppShell>
  );
}

export function StarterScreen() {
  const { settings, announce } = useDemo();
  const { plan, setPlan } = usePlan("arjun");
  const [optionsOpen, setOptionsOpen] = useState(false);
  const grow = plan.pots.grow;
  const cash = grow === 0;
  const range = arjunStarterRange;
  const max = Math.min(range.max, range.step * Math.floor((grow + plan.leftToSpend) / range.step));
  const value = Math.max(range.min, Math.min(grow, max)) / 100;
  const story: Story = "arjun";
  useEffect(() => {
    track("starter_plan_viewed", { story: "arjun" });
  }, []);
  function changeGrow(amount: number) {
    if (amount === grow) return;
    setPlan(withStarterGrow(plan, amount));
    announce(`Grow changed to ${formatMoney(amount).accessible}`);
    track("pot_edited", { story, pot: "grow", amount });
  }
  return (
    <AppShell title="Starter plan">
      <div className="tr-stack">
        <h1 className="tr-app-title">Your starter plan</h1>
        <div className="tr-card">
          {cash ? (
            <>
              <strong>Keep Grow as cash (no investing)</strong>
              {settings.arjunAnswers.horizon === "Within a year" && (
                <p className="tr-lead">
                  <strong>Money you need within a year is safer in cash.</strong> You can still
                  start with <Money amount={0} />.
                </p>
              )}
            </>
          ) : (
            <p>
              <Money amount={grow} /> a month into {fundFor(settings.halal)} <ExampleTag />
            </p>
          )}
        </div>
        {!cash && max >= range.min && (
          <div className="tr-block">
            <Stepper
              label="Grow in dirhams"
              min={range.min / 100}
              max={max / 100}
              step={range.step / 100}
              value={value}
              onChange={(amount) => changeGrow(amount * 100)}
            />
            <label htmlFor="starter-grow-slider">Monthly Grow amount</label>
            <input
              id="starter-grow-slider"
              className="tr-grow-slider"
              type="range"
              min={range.min / 100}
              max={max / 100}
              step={range.step / 100}
              value={value}
              aria-valuetext={formatMoney(value * 100).accessible}
              onChange={(event) => changeGrow(event.currentTarget.valueAsNumber * 100)}
            />
          </div>
        )}
        {!cash && <Outcomes monthlyGrow={grow} />}
        <FeeBlock grow={grow} />
        <Sheet
          title="See other options"
          open={optionsOpen}
          onOpenChange={setOptionsOpen}
          trigger={
            <Button variant="text" className="tr-self-start">
              See other options
            </Button>
          }
        >
          <div className="tr-stack">
            <Button
              variant="secondary"
              onClick={() => {
                changeGrow(0);
                setOptionsOpen(false);
              }}
            >
              Keep Grow as cash (no investing)
            </Button>
            <Button
              variant="secondary"
              disabled={max < range.min}
              onClick={() => {
                changeGrow(range.min);
                setOptionsOpen(false);
              }}
            >
              Start at <Money amount={range.min} />
            </Button>
          </div>
        </Sheet>
        <div className="tr-actions">
          <Button asChild variant="secondary">
            <Link to="/app/$story/shadow" params={{ story }}>
              Try with <Money amount={0} />
            </Link>
          </Button>
          <Button asChild>
            <Link to="/app/$story/proposal" params={{ story }}>
              Review this plan
            </Link>
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
