import { Snowflake } from "@phosphor-icons/react/dist/csr/Snowflake";
import { lazy, Suspense, useState } from "react";
import { CardFront } from "@/components/foundation/card-front";
import { cardStyles, type CardStyle } from "@/data/card-style";
import { calculateOutcomes } from "@/data/scenarios";
import { goldMinimum } from "@/lib/gold";
import type { LandingLocale } from "./copy";
import { LandingMoney } from "./money";
import { resetTilt, tilt, useVisible } from "./motion";
import { GoldChip } from "./uae";
import "./invest.css";

const Chart = lazy(() => import("./invest-chart"));
const outcome = calculateOutcomes(10_000);
const minimumInvestment = 10_000;

const localized = {
  en: {
    title: "Grow your money. Spend it in style.",
    stocks: "Stocks and funds from",
    fee: "Fees shown first.",
    pick: "Not sure what to pick?",
    questions: "Answer 5 questions. Get a ready portfolio.",
    bad: "Bad year",
    example: "Example · App investment simulator",
    badOutcome: "First-year loss",
    gold: "Gold from",
    goldTail: "at the Dubai rate.",
    metal: "Choose your metal.",
    finishes: ["Black", "Desert Gold", "Pearl"],
    facts: ["Freeze in one tap", "Pay in 150+ currencies (Example)", "Free to order (Example)"],
    terms: "Source: Prototype card features",
    freeze: "Freeze example card",
    frozen: "Example card frozen",
    risk: "Capital at risk. Past ranges, not a forecast.",
  },
  ar: {
    title: "نمِّ مالك. وأنفقه ببطاقتك.",
    stocks: "أسهم وصناديق من",
    fee: "ترى الرسوم أولًا.",
    pick: "محتار في الاختيار؟",
    questions: "أجب عن 5 أسئلة. واحصل على محفظة جاهزة.",
    bad: "سنة سيئة",
    example: "مثال · المحاكي الاستثماري في التطبيق",
    badOutcome: "خسارة السنة الأولى",
    gold: "ذهب من",
    goldTail: "بسعر دبي.",
    metal: "اختر لون بطاقتك المعدنية.",
    finishes: ["أسود", "ذهبي صحراوي", "لؤلؤي"],
    facts: ["جمّد البطاقة بضغطة", "ادفع بأكثر من 150 عملة (مثال)", "اطلبها مجانًا (مثال)"],
    terms: "المصدر: خصائص البطاقة التوضيحية",
    freeze: "جمّد البطاقة التوضيحية",
    frozen: "جُمّدت البطاقة التوضيحية",
    risk: "رأس مالك معرض للخطر. الأداء السابق لا يتنبأ بالمستقبل.",
  },
} as const;

export function Invest({ locale }: { locale: LandingLocale }) {
  const text = localized[locale];
  const [ref, near] = useVisible<HTMLDivElement>({ rootMargin: "200px", once: true });
  const [cards, cardsVisible] = useVisible<HTMLDivElement>({ once: true });
  const [selected, setSelected] = useState<CardStyle>("Desert Gold");
  const [frozen, setFrozen] = useState(false);
  return (
    <section
      id="invest-and-spend"
      className="landing-section landing-dark landing-invest"
      aria-labelledby="landing-invest-title"
    >
      <div className="landing-wrap">
        <h2 id="landing-invest-title">{text.title}</h2>
        <div className="landing-invest-layout">
          <div className="landing-invest-list" ref={ref}>
            <article>
              <h3>
                {text.stocks} <LandingMoney locale={locale} value={minimumInvestment} />.
              </h3>
              <p>{text.fee}</p>
              <div className="landing-chart-slot">
                {near && (
                  <Suspense fallback={null}>
                    <Chart locale={locale} />
                  </Suspense>
                )}
              </div>
              <p className="landing-source">{text.example}</p>
            </article>
            <article>
              <h3>{text.pick}</h3>
              <p>{text.questions}</p>
              <div className="landing-bad-year">
                <strong>{text.bad}</strong>
                <span>
                  {text.badOutcome}{" "}
                  <LandingMoney locale={locale} value={outcome.bad.change} signed />
                </span>
              </div>
              <p className="landing-source">{text.example}</p>
            </article>
            <article>
              <h3>
                {text.gold} <LandingMoney locale={locale} value={goldMinimum} />, {text.goldTail}
              </h3>
              <GoldChip locale={locale} variant="small" />
            </article>
          </div>
          <div className="landing-metals" ref={cards} data-visible={cardsVisible}>
            <h3>{text.metal}</h3>
            <div className="landing-card-fan" dir="ltr" data-selected={selected}>
              {cardStyles.map((style) => (
                <div key={style} className="landing-card-placement" data-card={style}>
                  <div
                    className="landing-metal-card landing-tilt"
                    data-frozen={frozen && selected === style}
                    onPointerMove={tilt}
                    onPointerLeave={resetTilt}
                  >
                    <CardFront appearance={style} lazy />
                  </div>
                </div>
              ))}
            </div>
            <div className="landing-metal-choices">
              {cardStyles.map((style, index) => (
                <button
                  key={style}
                  type="button"
                  aria-pressed={selected === style}
                  onClick={() => setSelected(style)}
                >
                  {text.finishes[index]}
                </button>
              ))}
            </div>
            <ul>
              {text.facts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
            <button
              type="button"
              className="landing-freeze landing-text-link"
              aria-pressed={frozen}
              onClick={() => setFrozen(!frozen)}
            >
              <Snowflake size={20} aria-hidden="true" />
              {frozen ? text.frozen : text.freeze}
            </button>
            <p className="landing-source">{text.terms}</p>
          </div>
        </div>
        <p className="landing-invest-risk landing-source">{text.risk}</p>
      </div>
    </section>
  );
}
