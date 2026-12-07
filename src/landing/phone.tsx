import { Check } from "@phosphor-icons/react/dist/csr/Check";
import { Scan as ScanFace } from "@phosphor-icons/react/dist/csr/Scan";
import { CellSignalFull as Signal } from "@phosphor-icons/react/dist/csr/CellSignalFull";
import { WifiHigh as Wifi } from "@phosphor-icons/react/dist/csr/WifiHigh";
import { BatteryFull } from "@phosphor-icons/react/dist/csr/BatteryFull";
import { useEffect, useState, type ReactNode } from "react";
import icon from "@/assets/generated/app-icon.webp";
import { PaydayChart } from "@/components/foundation/payday-chart";
import { LandingMoney } from "./money";
import { resetTilt, tilt, useActiveLoop, useLandingReducedMotion, useVisible } from "./motion";
import type { LandingLocale } from "./copy";

export const planNames = {
  en: ["Bills", "Family", "Safety", "Grow", "Spend"],
  ar: ["الفواتير", "العائلة", "الأمان", "النمو", "الإنفاق"],
} as const;

export function PlanRing({
  locale,
  values,
  salary,
  inverse = false,
  roll = false,
}: {
  locale: LandingLocale;
  values: readonly number[];
  salary: number;
  inverse?: boolean;
  roll?: boolean;
}) {
  const names = planNames[locale];
  const description = names
    .map(
      (name, index) => `${name} ${salary ? Math.round(((values[index] ?? 0) * 100) / salary) : 0}%`,
    )
    .join(", ");
  return (
    <div className="landing-ring">
      <PaydayChart values={values} salary={salary} inverse={inverse} description={description}>
        <small>{locale === "ar" ? "يوم الراتب" : "Payday plan"}</small>
        <strong>
          <LandingMoney locale={locale} value={salary} roll={roll} />
        </strong>
      </PaydayChart>
    </div>
  );
}

export function PhoneFrame({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`landing-phone ${className}`}>
      <div className="landing-phone-glass">{children}</div>
      <span aria-hidden="true" className="landing-phone-island" />
    </div>
  );
}

const screens = {
  en: {
    date: "Monday, 28 December",
    wps: "Salary (WPS)",
    wpsHint: "How employers send your salary",
    plan: "Your December plan",
    approval: "December plan approved",
    face: "Confirm your plan with Face ID",
    rent: "Rent cheque",
    covered: "Fully covered",
    family: "Mum receives",
    fee: "Fee",
    example: "Example · Arjun’s December demo",
    label: "App preview. Salary arrives, a plan splits it, and you approve it.",
  },
  ar: {
    date: "الاثنين، 28 ديسمبر",
    wps: "الراتب (نظام حماية الأجور)",
    wpsHint: "طريقة إرسال راتبك من جهة عملك",
    plan: "خطتك لديسمبر",
    approval: "اعتُمدت خطة ديسمبر",
    face: "أكّد خطتك ببصمة الوجه",
    rent: "شيك الإيجار",
    covered: "المبلغ مغطّى بالكامل",
    family: "يصل إلى والدتك",
    fee: "الرسم",
    example: "مثال · بيانات أرجون لديسمبر",
    label: "عرض للتطبيق. يصل راتبك، توزّعه الخطة، ثم توافق عليها.",
  },
} as const;
const phaseDuration = [1_450, 2_000, 1_300, 2_550, 1_450, 3_050];

export function HeroPhone({
  locale,
  salary,
  values,
}: {
  locale: LandingLocale;
  salary: number;
  values: readonly number[];
}) {
  const [ref, visible] = useVisible<HTMLElement>();
  const reduced = useLandingReducedMotion();
  const running = useActiveLoop(visible, reduced);
  const [step, setStep] = useState(0);
  const phase = reduced ? 3 : step;
  const text = screens[locale];
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(
      () => setStep((current) => (current + 1) % phaseDuration.length),
      phaseDuration[step],
    );
    return () => window.clearTimeout(timer);
  }, [running, step]);
  return (
    <figure ref={ref} className="landing-product">
      <div
        role="img"
        aria-label={text.label}
        className="landing-phone-visual"
        data-loop={running}
        data-phase={phase}
      >
        <div
          className="landing-phone-angle landing-tilt"
          onPointerMove={tilt}
          onPointerLeave={resetTilt}
          aria-hidden="true"
        >
          <PhoneFrame>
            <div className="landing-phone-status" dir="ltr">
              <span>9:41</span>
              <span>
                <Signal size={12} />
                <Wifi size={12} />
                <BatteryFull size={15} />
              </span>
            </div>
            <div className="landing-phone-screen" data-screen={phase} key={phase}>
              {phase < 2 && (
                <div className="landing-lock">
                  <p>{text.date}</p>
                  <time dir="ltr">9:41</time>
                  {phase === 1 && (
                    <div className="landing-notification">
                      <img src={icon} width={34} height={34} alt="" />
                      <div>
                        <strong>{text.wps}</strong>
                        <small>{text.wpsHint}</small>
                        <span lang="en" dir="ltr">
                          Acme Technologies LLC
                        </span>
                        <LandingMoney locale={locale} value={salary} signed decimals roll />
                      </div>
                    </div>
                  )}
                </div>
              )}
              {phase >= 2 && phase <= 4 && (
                <div className="landing-phone-plan">
                  <p>{text.plan}</p>
                  <PlanRing
                    locale={locale}
                    values={phase === 2 ? [salary] : values}
                    salary={salary}
                    roll={phase === 3}
                  />
                  <ul>
                    {planNames[locale].map((name, index) => (
                      <li key={name}>
                        <span>{name}</span>
                        <LandingMoney
                          locale={locale}
                          value={values[index] ?? 0}
                          roll={phase === 3}
                        />
                      </li>
                    ))}
                  </ul>
                  {phase === 4 && (
                    <div className="landing-face">
                      <ScanFace size={42} />
                      <span>{text.face}</span>
                    </div>
                  )}
                </div>
              )}
              {phase === 5 && (
                <div className="landing-approved">
                  <Check size={44} />
                  <strong>{text.approval}</strong>
                </div>
              )}
            </div>
          </PhoneFrame>
        </div>
        <div className="landing-popouts" aria-hidden="true">
          {phase >= 2 && (
            <div className="landing-popout landing-popout-rent">
              <small>{text.rent}</small>
              <strong>{text.covered}</strong>
            </div>
          )}
          {phase >= 3 && (
            <div className="landing-popout landing-popout-family">
              <small>{text.family}</small>
              <strong dir="ltr">₹ 37,812</strong>
            </div>
          )}
          {(reduced || phase >= 4) && (
            <div className="landing-popout landing-popout-fee">
              <small>{text.fee}</small>
              <strong>
                <LandingMoney locale={locale} value={827} />
              </strong>
            </div>
          )}
        </div>
      </div>
      <figcaption className="landing-source">{text.example}</figcaption>
    </figure>
  );
}
