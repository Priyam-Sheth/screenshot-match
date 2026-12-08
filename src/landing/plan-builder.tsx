import { ArrowUpRight } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import { Minus } from "@phosphor-icons/react/dist/csr/Minus";
import { Plus } from "@phosphor-icons/react/dist/csr/Plus";
import { useEffect, useState, type CSSProperties, type MouseEvent } from "react";
import { planNames, type LandingLocale } from "./copy";
import { LandingMoney } from "./money";
import { PlanRing } from "./plan-ring";
import {
  calculateMonth,
  defaultMonth,
  landingDraftKey,
  monthBounds,
  type MonthInputs,
  type RentCheques,
} from "./plan-math";

const builderCopy = {
  en: {
    title: "See your month in 10 seconds.",
    controls: "Your numbers",
    salary: "Monthly salary",
    rent: "Rent per year",
    family: "Money home each month",
    school: "School fees per term",
    cheques: "Rent cheques per year",
    plan: "Your plan",
    rentPot: "Rent pot per payday",
    spend: "Left to spend",
    impossible: "Your fixed costs are higher than your salary. Start with what fits.",
    help: "Illustrative. Your real plan uses your salary and bills, with your consent.",
    try: "Open the app with this plan",
    decrease: "Decrease",
    increase: "Increase",
    dirhams: "dirhams",
  },
  ar: {
    title: "شاهد خطة شهرك في 10 ثوانٍ.",
    controls: "أرقامك",
    salary: "الراتب الشهري",
    rent: "الإيجار السنوي",
    family: "المبلغ المرسل للعائلة شهريًا",
    school: "رسوم الفصل الدراسي",
    cheques: "شيكات الإيجار سنويًا",
    plan: "خطتك",
    rentPot: "مخصّص الإيجار كل يوم راتب",
    spend: "المتبقي للإنفاق",
    impossible: "تكاليفك الثابتة أعلى من راتبك. ابدأ بما يسمح به راتبك.",
    help: "بموافقتك، تستخدم خطتك الفعلية راتبك وفواتيرك.",
    try: "افتح التطبيق بهذه الخطة",
    decrease: "خفض",
    increase: "زيادة",
    dirhams: "درهمًا",
  },
} as const;

const chequeOptions = [1, 2, 4, 12] satisfies RentCheques[];
const steps = { salary: 25_000, rent: 100_000, family: 10_000, school: 25_000 } as const;
type AmountKey = keyof typeof steps;

function AmountControl({
  name,
  value,
  update,
  locale,
}: {
  name: AmountKey;
  value: number;
  update: (value: number) => void;
  locale: LandingLocale;
}) {
  const copy = builderCopy[locale];
  const label = copy[name];
  const [min, max] = monthBounds[name];
  const step = steps[name];
  const id = `landing-${name}-range`;
  return (
    <div className="landing-amount-control">
      <label htmlFor={id}>{label}</label>
      <output htmlFor={id}>
        <LandingMoney locale={locale} value={value} />
      </output>
      <div className="landing-range-controls">
        <button
          type="button"
          disabled={value <= min}
          aria-label={`${copy.decrease} ${label}`}
          onClick={() => update(Math.max(min, value - step))}
        >
          <Minus size={17} aria-hidden="true" />
        </button>
        <input
          id={id}
          type="range"
          min={min / 100}
          max={max / 100}
          step={step / 100}
          value={value / 100}
          aria-valuetext={`${value / 100} ${copy.dirhams}`}
          onChange={(event) => update(Number(event.target.value) * 100)}
          style={{ "--range-progress": `${((value - min) * 100) / (max - min)}%` } as CSSProperties}
        />
        <button
          type="button"
          disabled={value >= max}
          aria-label={`${copy.increase} ${label}`}
          onClick={() => update(Math.min(max, value + step))}
        >
          <Plus size={17} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function PlanBuilder({ locale }: { locale: LandingLocale }) {
  const text = builderCopy[locale];
  const [ready, setReady] = useState(false);
  const [inputs, setInputs] = useState(defaultMonth);
  const plan = calculateMonth(inputs);
  const distribution = Object.values(plan.parts);
  useEffect(() => setReady(true), []);
  const update = <Key extends keyof MonthInputs>(key: Key, value: MonthInputs[Key]) =>
    setInputs((previous) => ({ ...previous, [key]: value }));
  function carry(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    try {
      sessionStorage.setItem(landingDraftKey, JSON.stringify(inputs));
    } catch {
      /* use the app defaults */
    }
  }
  return (
    <div id="try-your-month" className="landing-builder">
      <h3>{text.title}</h3>
      <div className="landing-builder-grid">
        <fieldset className="landing-builder-controls" disabled={!ready}>
          <legend className="sr-only">{text.controls}</legend>
          <AmountControl
            locale={locale}
            name="salary"
            value={inputs.salary}
            update={(value) => update("salary", value)}
          />
          <AmountControl
            locale={locale}
            name="rent"
            value={inputs.rent}
            update={(value) => update("rent", value)}
          />
          <fieldset>
            <legend>{text.cheques}</legend>
            <div className="landing-detents">
              {chequeOptions.map((option) => (
                <label key={option}>
                  <input
                    type="radio"
                    name="rent-cheques"
                    checked={inputs.cheques === option}
                    onChange={() => update("cheques", option)}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <AmountControl
            locale={locale}
            name="family"
            value={inputs.family}
            update={(value) => update("family", value)}
          />
          <AmountControl
            locale={locale}
            name="school"
            value={inputs.school}
            update={(value) => update("school", value)}
          />
        </fieldset>
        <div className="landing-builder-plan">
          <h4>{text.plan}</h4>
          <PlanRing locale={locale} salary={inputs.salary} values={distribution} />
          <dl className="landing-plan-values">
            {distribution.map((value, index) => (
              <div key={index}>
                <dt>{planNames[locale][index]}</dt>
                <dd>
                  <LandingMoney locale={locale} value={value} />
                </dd>
              </div>
            ))}
            <div className="landing-builder-detail">
              <dt>{text.rentPot}</dt>
              <dd>
                <LandingMoney locale={locale} value={plan.rentPerPayday} />
              </dd>
            </div>
            <div>
              <dt>{text.spend}</dt>
              <dd>
                <LandingMoney locale={locale} value={plan.parts.spend} />
              </dd>
            </div>
          </dl>
          <p role="status" className="landing-plan-warning">
            {plan.impossible ? text.impossible : ""}
          </p>
          <a data-app-launch className="landing-pill" href={`/app?lang=${locale}`} onClick={carry}>
            {text.try}
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
          <p className="landing-source">{text.help}</p>
        </div>
      </div>
    </div>
  );
}
