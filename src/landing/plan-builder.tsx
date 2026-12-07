import { ArrowUpRight } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import { Minus } from "@phosphor-icons/react/dist/csr/Minus";
import { Plus } from "@phosphor-icons/react/dist/csr/Plus";
import { useEffect, useState, type MouseEvent } from "react";
import { planNames, type LandingLocale } from "./copy";
import { LandingMoney } from "./money";
import { PlanRing } from "./phone";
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
    include: "Include school fees",
    cheques: "Rent cheques per year",
    plan: "Your example plan",
    rentPot: "Rent set aside each payday",
    cheque: "Each rent cheque",
    spend: "Left to spend",
    impossible: "Your fixed costs are higher than your salary. Start with what fits.",
    fees: "The example transfer fee comes out of Spend.",
    help: "Illustrative. Your real plan uses your salary and bills, with your consent.",
    try: "Open the app with this plan",
    source: "Source: Your entries and Arjun’s demo plan",
    decrease: "Decrease",
    increase: "Increase",
    dirhams: "in dirhams",
  },
  ar: {
    title: "شاهد خطة شهرك في 10 ثوانٍ.",
    controls: "أرقامك",
    salary: "الراتب الشهري",
    rent: "الإيجار السنوي",
    family: "المبلغ المرسل للعائلة شهريًا",
    school: "رسوم الفصل الدراسي",
    include: "أضف رسوم الدراسة",
    cheques: "شيكات الإيجار سنويًا",
    plan: "مثال لخطتك",
    rentPot: "ما تدّخره للإيجار كل يوم راتب",
    cheque: "مبلغ كل شيك إيجار",
    spend: "المتبقي للإنفاق",
    impossible: "تكاليفك الثابتة أعلى من راتبك. ابدأ بما يسمح به راتبك.",
    fees: "يُخصم رسم التحويل التوضيحي من مبلغ الإنفاق.",
    help: "مثال توضيحي. بموافقتك، تستخدم خطتك الفعلية راتبك وفواتيرك.",
    try: "افتح التطبيق بهذه الخطة",
    source: "المصدر: أرقامك وخطة أرجون التوضيحية",
    decrease: "خفض",
    increase: "زيادة",
    dirhams: "بالدرهم",
  },
} as const;
const chequeOptions = [1, 2, 4, 12] satisfies RentCheques[];

function AmountControl({
  name,
  label,
  value,
  step,
  update,
  locale,
}: {
  name: keyof typeof monthBounds;
  label: string;
  value: number;
  step: number;
  update: (value: number) => void;
  locale: LandingLocale;
}) {
  const copy = builderCopy[locale];
  const [min, max] = monthBounds[name];
  const [editing, setEditing] = useState<string | null>(null);
  const apply = (amount: number) => update(Math.max(min, Math.min(max, Math.round(amount))));
  return (
    <div className="landing-amount-control">
      <label htmlFor={`landing-${name}-range`}>{label}</label>
      <output htmlFor={`landing-${name}-range landing-${name}-number`}>
        <LandingMoney locale={locale} value={value} roll />
      </output>
      <input
        id={`landing-${name}-range`}
        type="range"
        min={min / 100}
        max={max / 100}
        step={step / 100}
        value={value / 100}
        aria-valuetext={`${value / 100} ${copy.dirhams}`}
        onChange={(event) => apply(Number(event.target.value) * 100)}
      />
      <div className="landing-stepper">
        <button
          type="button"
          disabled={value <= min}
          aria-label={`${copy.decrease} ${label}`}
          onClick={() => apply(value - step)}
        >
          <Minus size={17} />
        </button>
        <input
          id={`landing-${name}-number`}
          type="number"
          dir="ltr"
          aria-label={`${label} ${copy.dirhams}`}
          inputMode="decimal"
          min={min / 100}
          max={max / 100}
          step=".01"
          value={editing ?? value / 100}
          onChange={(event) => {
            setEditing(event.target.value);
            if (event.target.value.length) apply(Number(event.target.value) * 100);
          }}
          onBlur={() => setEditing(null)}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
        />
        <button
          type="button"
          disabled={value >= max}
          aria-label={`${copy.increase} ${label}`}
          onClick={() => apply(value + step)}
        >
          <Plus size={17} />
        </button>
      </div>
    </div>
  );
}

export function PlanBuilder({ locale }: { locale: LandingLocale }) {
  const text = builderCopy[locale];
  const [ready, setReady] = useState(false);
  const [inputs, setInputs] = useState(defaultMonth);
  const [schoolEnabled, setSchoolEnabled] = useState(false);
  const activeInputs = { ...inputs, school: schoolEnabled ? inputs.school : 0 };
  const plan = calculateMonth(activeInputs);
  const distribution = Object.values(plan.parts);
  useEffect(() => setReady(true), []);
  const update = <Key extends keyof MonthInputs>(key: Key, value: MonthInputs[Key]) =>
    setInputs((previous) => ({ ...previous, [key]: value }));
  const carry = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    try {
      sessionStorage.setItem(landingDraftKey, JSON.stringify(activeInputs));
    } catch {
      /* use the app defaults */
    }
  };
  return (
    <div id="try-your-month" className="landing-builder">
      <h3>{text.title}</h3>
      <div className="landing-builder-grid">
        <fieldset className="landing-builder-controls" disabled={!ready}>
          <legend className="sr-only">{text.controls}</legend>
          <AmountControl
            locale={locale}
            name="salary"
            label={text.salary}
            value={inputs.salary}
            step={25_000}
            update={(value) => update("salary", value)}
          />
          <AmountControl
            locale={locale}
            name="rent"
            label={text.rent}
            value={inputs.rent}
            step={100_000}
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
            label={text.family}
            value={inputs.family}
            step={10_000}
            update={(value) => update("family", value)}
          />
          <label className="landing-school-toggle">
            <input
              type="checkbox"
              role="switch"
              checked={schoolEnabled}
              onChange={(event) => setSchoolEnabled(event.target.checked)}
            />
            {text.include}
          </label>
          {schoolEnabled && (
            <AmountControl
              locale={locale}
              name="school"
              label={text.school}
              value={inputs.school}
              step={25_000}
              update={(value) => update("school", value)}
            />
          )}
        </fieldset>
        <div className="landing-builder-plan">
          <h4>{text.plan}</h4>
          <PlanRing locale={locale} salary={inputs.salary} values={distribution} roll />
          <dl className="landing-plan-values">
            {distribution.map((value, index) => (
              <div key={index}>
                <dt>{planNames[locale][index]}</dt>
                <dd>
                  <LandingMoney locale={locale} value={value} roll />
                </dd>
              </div>
            ))}
            <div className="landing-builder-detail">
              <dt>{text.rentPot}</dt>
              <dd>
                <LandingMoney locale={locale} value={plan.rentPerPayday} roll />
              </dd>
            </div>
            <div>
              <dt>{text.cheque}</dt>
              <dd>
                <LandingMoney locale={locale} value={plan.chequeAmount} roll />
              </dd>
            </div>
            <div>
              <dt>{text.spend}</dt>
              <dd>
                <LandingMoney locale={locale} value={plan.parts.spend} roll />
              </dd>
            </div>
          </dl>
          <p role="status" className="landing-plan-warning">
            {plan.impossible ? text.impossible : ""}
          </p>
          {plan.transferFee > 0 && <p className="landing-source">{text.fees}</p>}
          <a data-app-launch className="landing-pill" href={`/app?lang=${locale}`} onClick={carry}>
            {text.try}
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
          <p className="landing-source">{text.source}</p>
          <p className="landing-source">{text.help}</p>
        </div>
      </div>
    </div>
  );
}
