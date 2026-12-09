import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { AmountText, Button, Group, ListRow, SegmentedControl } from "@/components/ui/app-kit";
import { useCopy } from "@/i18n/language";
import { useAppStore, useWallet } from "@/state/store";
import {
  fiveYearOutcomes,
  initialRisk,
  managedMix,
  riskIndex,
  riskNames,
  type RiskAnswers,
} from "@/lib/managed";
import { DetailLine, Screen } from "./shared";
import { AmountSlider } from "./amount-slider";

const questions = [
  {
    title: "When will you need this money?",
    answers: ["Under 2 years", "2–5 years", "5–10 years", "10+ years"],
  },
  { title: "What do you do in a bad year?", answers: ["Sell everything", "Wait", "Invest more"] },
  { title: "How much of each salary could you invest without stress?", answers: [] },
  { title: "Halal only?", answers: ["Yes", "No"] },
  { title: "Have you invested before?", answers: ["Never", "A little", "Regularly"] },
] as const;

export function RiskCheck() {
  const t = useCopy();
  const halalInvesting = useWallet().halalInvesting === true;
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<RiskAnswers>(initialRisk);
  const [done, setDone] = useState(false);
  const [picked, setPicked] = useState<readonly number[]>([]);
  const [choice, setChoice] = useState<(typeof riskNames)[number]>();
  const [acknowledged, setAcknowledged] = useState(false);
  const navigate = useNavigate();
  const question = questions[step]!;
  const halal = halalInvesting || answers.halal;
  const totalSteps = halalInvesting ? 4 : 5;
  const visibleStep = halalInvesting && step > 3 ? step : step + 1;
  const recommend = riskIndex(answers);
  const risk = choice ?? riskNames[recommend]!;
  const riskier = riskNames.indexOf(risk) > recommend;
  const active =
    step === 0
      ? answers.horizon
      : step === 1
        ? answers.loss
        : step === 3
          ? answers.halal
            ? 0
            : 1
          : answers.experience;
  const choose = (index: number) => {
    if (!picked.includes(step)) setPicked([...picked, step]);
    if (step === 0) setAnswers({ ...answers, horizon: index });
    else if (step === 1) setAnswers({ ...answers, loss: index });
    else if (step === 3) setAnswers({ ...answers, halal: index === 0 });
    else setAnswers({ ...answers, experience: index });
  };
  if (!done)
    return (
      <Screen title={question.title} back="/app/invest">
        <p className="fs-muted">
          {t("Question {current} of {total}", { current: visibleStep, total: totalSteps })}
        </p>
        <progress
          className="fs-risk-progress"
          value={visibleStep}
          max={totalSteps}
          aria-label={t("Risk check progress")}
        />
        {step === 1 && (
          <p>
            {t("Your balance drops from")} <AmountText value={1000000} /> {t("to")}{" "}
            <AmountText value={750000} />. {t("What do you do?")}
          </p>
        )}
        {step === 2 ? (
          <AmountSlider
            label="Monthly amount in dirhams"
            max={5000}
            value={answers.budget / 100}
            onChange={(budget) => setAnswers({ ...answers, budget: budget * 100 })}
          />
        ) : (
          <div className="fs-fields" role="radiogroup" aria-label={t(question.title)}>
            {question.answers.map((item, index) => (
              <label key={item} className="fs-answer">
                <input
                  type="radio"
                  name="risk-answer"
                  checked={picked.includes(step) && active === index}
                  onChange={() => choose(index)}
                />
                {t(item)}
              </label>
            ))}
          </div>
        )}
        <div className="fs-actions">
          {step > 0 && (
            <Button
              variant="secondary"
              onClick={() => setStep(halalInvesting && step === 4 ? 2 : step - 1)}
            >
              Back
            </Button>
          )}
          <Button
            disabled={step !== 2 && !picked.includes(step)}
            onClick={() => {
              if (step === 4) setDone(true);
              else setStep(halalInvesting && step === 2 ? 4 : step + 1);
            }}
          >
            {step === 4 ? "See portfolio" : "Next"}
          </Button>
        </div>
      </Screen>
    );
  const mix = managedMix(risk, halal);
  const horizon = questions[0].answers[answers.horizon]!;
  const loss = [
    "would sell in a bad year",
    "would wait in a bad year",
    "would invest more in a bad year",
  ][answers.loss];
  let offset = 0;
  return (
    <Screen
      title={t(halal ? "{risk} · Halal portfolio" : "{risk} portfolio", { risk: t(risk) })}
      back="/app/invest"
    >
      <p className="fs-muted">
        {t("Your time horizon is {horizon}. You {loss}. We suggest {risk}.", {
          horizon: t(horizon),
          loss: t(loss ?? ""),
          risk: t(riskNames[recommend] ?? ""),
        })}
      </p>
      <svg
        className="fs-risk-donut"
        viewBox="0 0 120 120"
        role="img"
        aria-label={mix.map((item) => `${t(item.name)} ${item.value}%`).join(", ")}
      >
        {mix.map((item) => {
          const start = offset;
          offset += item.value;
          return (
            <circle
              key={item.name}
              cx="60"
              cy="60"
              r="48"
              stroke={item.color}
              strokeWidth="16"
              fill="none"
              pathLength="100"
              strokeDasharray={`${item.value} ${100 - item.value}`}
              strokeDashoffset={-start}
              transform="rotate(-90 60 60)"
            />
          );
        })}
      </svg>
      <ul className="fs-legend">
        {mix.map((item) => (
          <li key={item.name}>
            <span style={{ background: item.color }} aria-hidden="true" />
            {t(item.name)} {item.value}%
          </li>
        ))}
      </ul>
      {risk === "Adventurous" && (
        <p className="fs-muted">
          {t("Crypto is capped at 5%. High risk. You can lose all of this part.")}
        </p>
      )}
      <SegmentedControl
        label="Choose portfolio risk"
        options={riskNames}
        value={risk}
        onChange={(next) => {
          setChoice(next);
          setAcknowledged(false);
        }}
      />
      {riskier && (
        <label className="fs-answer">
          <input
            type="checkbox"
            checked={acknowledged}
            onChange={(event) => setAcknowledged(event.target.checked)}
          />
          {t("I understand. Higher risk means bigger swings, both ways.")}
        </label>
      )}
      <Group title="Five-year outcomes">
        <ListRow title="Monthly contribution" trailing={<AmountText value={100000} />} />
        {fiveYearOutcomes(risk).map((value) => (
          <ListRow
            key={value.label}
            title={value.label}
            trailing={
              <>
                <AmountText value={value.outcome} />
                <AmountText value={value.change} signed tone="market" />
              </>
            }
          />
        ))}
      </Group>
      <dl>
        <DetailLine label="Yearly cost">
          <AmountText value={9542} />
        </DetailLine>
      </dl>
      <p className="fs-muted">{t("Illustrative managed portfolio")}</p>
      <div className="fs-actions">
        <Button variant="text" onClick={() => setDone(false)}>
          Edit answers
        </Button>
        <Button
          disabled={riskier && !acknowledged}
          onClick={() => {
            useAppStore.getState().updateWallet({
              managed: { risk, halal },
              halal: halal ? "yes" : "no",
            });
            void navigate({ to: "/app/payday/proposal" });
          }}
        >
          Use for my Grow pot
        </Button>
      </div>
    </Screen>
  );
}
