import { ArrowUpRight } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import { Minus } from "@phosphor-icons/react/dist/csr/Minus";
import { Plus } from "@phosphor-icons/react/dist/csr/Plus";
import { useEffect, useState, type CSSProperties, type MouseEvent } from "react";
import { landingCopy, planNames, type LandingLocale } from "./copy";
import { LandingDirham } from "./dirham-glyph";
import { landingAmount } from "./format";
import { LandingMoney } from "./money";
import { PlanRing } from "./plan-ring";
import { percentOf, rateText, salaryShares } from "@/lib/format/percent";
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
    afterFees: "After fees",
    noFee: "No fee",
    impossible: "Your fixed costs are higher than your salary. Start with what fits.",
    try: "Open the app with this plan",
    decrease: "Decrease",
    increase: "Increase",
    dirhams: "dirhams",
    amountRange: (min: string, max: string) =>
      `Enter a whole amount from ${min} to ${max} dirhams.`,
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
    afterFees: "بعد الرسوم",
    noFee: "بلا رسوم",
    impossible: "تكاليفك الثابتة أعلى من راتبك. ابدأ بما يسمح به راتبك.",
    try: "افتح التطبيق بهذه الخطة",
    decrease: "خفض",
    increase: "زيادة",
    dirhams: "درهمًا",
    amountRange: (min: string, max: string) => `أدخل مبلغًا صحيحًا من ${min} إلى ${max} درهمًا.`,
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
  const [entry, setEntry] = useState<string | null>(null);
  const [invalidEntry, setInvalidEntry] = useState(false);
  const displayedAmount = entry ?? landingAmount(value, locale);

  function applyAmount(amount: number) {
    setEntry(null);
    setInvalidEntry(false);
    update(amount);
  }

  function commitEntry() {
    if (entry === null) return;
    const digits = entry
      .trim()
      .replace(/[,،٬]/g, "")
      .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660))
      .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x6f0));
    const amount = Number(digits) * 100;
    if (!/^\d+$/.test(digits) || !Number.isSafeInteger(amount) || amount < min || amount > max) {
      setInvalidEntry(true);
      return;
    }
    applyAmount(amount);
  }

  return (
    <div className="landing-amount-control">
      <label htmlFor={id}>{label}</label>
      <div
        className="landing-amount-entry"
        dir="ltr"
        style={
          { "--entry-digits": Math.max(4, Math.min(displayedAmount.length, 11)) } as CSSProperties
        }
      >
        <LandingDirham />
        <input
          type="text"
          inputMode="numeric"
          aria-label={`${label} (${copy.dirhams})`}
          aria-invalid={invalidEntry || undefined}
          aria-describedby={invalidEntry ? `${id}-error` : undefined}
          value={displayedAmount}
          onFocus={() => setEntry((current) => current ?? String(value / 100))}
          onChange={(event) => {
            setEntry(event.target.value);
            setInvalidEntry(false);
          }}
          onBlur={commitEntry}
          onKeyDown={(event) => {
            if (event.key === "Enter") commitEntry();
            if (event.key === "Escape") {
              setEntry(null);
              setInvalidEntry(false);
            }
          }}
        />
      </div>
      {invalidEntry && (
        <p id={`${id}-error`} className="landing-amount-error" role="alert">
          {copy.amountRange(landingAmount(min, locale), landingAmount(max, locale))}
        </p>
      )}
      <div className="landing-range-controls">
        <button
          type="button"
          disabled={value <= min}
          aria-label={`${copy.decrease} ${label}`}
          onClick={() => applyAmount(Math.max(min, value - step))}
        >
          <Minus size={17} aria-hidden="true" />
        </button>
        <input
          id={id}
          type="range"
          min={min / 100}
          max={max / 100}
          step={1}
          value={value / 100}
          aria-valuetext={`${value / 100} ${copy.dirhams}`}
          onChange={(event) => applyAmount(Number(event.target.value) * 100)}
          style={{ "--range-progress": `${((value - min) * 100) / (max - min)}%` } as CSSProperties}
        />
        <button
          type="button"
          disabled={value >= max}
          aria-label={`${copy.increase} ${label}`}
          onClick={() => applyAmount(Math.min(max, value + step))}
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
  const shares = salaryShares(distribution, inputs.salary);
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
                  <small className="landing-salary-share">
                    <bdi dir="ltr">{rateText(shares[index] ?? 0)}</bdi>{" "}
                    {locale === "ar" ? "من الراتب" : "of salary"}
                  </small>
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
              <dt>
                {text.spend}
                <small className="landing-spend-fees">
                  {plan.transferFee > 0 ? (
                    <>
                      {text.afterFees}{" "}
                      <LandingMoney locale={locale} value={plan.transferFee} decimals />{" "}
                      <bdi dir="ltr">
                        ({rateText(percentOf(plan.transferFee, plan.parts.family))})
                      </bdi>
                    </>
                  ) : (
                    text.noFee
                  )}
                </small>
              </dt>
              <dd aria-live="polite">
                <LandingMoney locale={locale} value={plan.parts.spend - plan.transferFee} />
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
        </div>
      </div>
      <p className="landing-builder-disclosure landing-source">{landingCopy[locale].prototype}</p>
    </div>
  );
}
