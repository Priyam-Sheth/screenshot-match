import { useState } from "react";
import dusk from "@/assets/landing/business-bay.webp";
import type { LandingLocale } from "./copy";
import { Roll } from "./kinetics";
import { useActiveLoop, useLandingReducedMotion, useVisible } from "./motion";
import { PlanBuilder } from "./plan-builder";
import "./problem.css";

export const research = {
  remittances: "https://centralbank.ae/media/t1jnfrc3/fsr-2025-en-3.pdf#page=34",
  retirement: "https://www.blackrock.com/ae/intermediaries/read-on-retirement-gcc-2026-eloqua-form",
  cash: "https://www.khaleejtimes.com/business/cash-gold-or-property-where-uae-residents-are-holding-their-savings",
  survey:
    "https://me.peoplemattersglobal.com/amp/news/compensation-benefits/only-6percent-of-uae-workers-expect-workplace-pension-schemes-to-fund-their-retirement-50264",
  photo: "https://unsplash.com/photos/city-with-high-rise-buildings-during-night-time-gd3Qa4i6USo",
} as const;

const problemCopy = {
  en: {
    title: "Your salary is monthly. Your life isn’t.",
    intro:
      "Rent goes out in a few big cheques. School fees come every term. Money goes home every month. The rest often just sits there.",
    figures: [
      [
        "billion dirhams",
        "Sent abroad through UAE exchange businesses in 2025.",
        "Central Bank of the UAE · Financial Stability Report 2025",
      ],
      [
        "%",
        "Of regular savers surveyed in the UAE hold savings in cash.",
        "BlackRock · Read on Retirement GCC 2026",
      ],
      [
        "%",
        "Of UAE workers surveyed pay into a pension or long-term plan.",
        "BlackRock · Read on Retirement GCC 2026",
      ],
    ],
    quoteLabel: "What UAE investors are asking today · public comments, Nov 2026",
    pause: "Pause comments",
    resume: "Resume comments",
    quotes: [
      ["What are the fees?", "Every fee in dirhams, before you pay."],
      ["high trading fees, and not so great conversion rates", "One clear rate. Fee shown first."],
      ["there was some spread", "See the rate and fee first."],
      [
        "transferring funds alone is inconvenient",
        "With your consent, the app sees your salary when it lands.",
      ],
      [
        "1-2 days to reflect on your account",
        "Pay instantly with Aani, the UAE’s instant payment service.",
      ],
      [
        "I can't check the availability without opening an account",
        "Try the demo before you sign up.",
      ],
    ],
    photo: "Dubai Canal at dusk · Shahbaz Khan / Unsplash",
    photoAlt: "Apartment towers and lit footbridges by Dubai Canal at dusk",
  },
  ar: {
    title: "راتبك شهري. ومصاريفك لها مواعيد مختلفة.",
    intro:
      "تدفع الإيجار بشيكات كبيرة. وتدفع رسوم الدراسة كل فصل. وترسل المال لعائلتك كل شهر. وغالبًا يبقى الباقي في حسابك.",
    figures: [
      [
        "مليار درهم",
        "أُرسلت إلى الخارج عبر شركات الصرافة الإماراتية في 2025.",
        "مصرف الإمارات المركزي · تقرير الاستقرار المالي 2025",
      ],
      [
        "%",
        "من المدّخرين بانتظام في الاستطلاع الإماراتي يحتفظون بمدّخرات نقدية.",
        "بلاك روك · دراسة التقاعد في الخليج 2026",
      ],
      [
        "%",
        "من العاملين المشاركين في الإمارات يدفعون لخطة تقاعد أو ادخار طويل الأجل.",
        "بلاك روك · دراسة التقاعد في الخليج 2026",
      ],
    ],
    quoteLabel: "ما يسأل عنه المستثمرون في الإمارات · تعليقات عامة، نوفمبر 2026",
    pause: "أوقف التعليقات",
    resume: "استأنف التعليقات",
    quotes: [
      ["كم تبلغ الرسوم؟", "ترى كل رسم بالدرهم، قبل أن تدفع."],
      ["رسوم تداول عالية وأسعار صرف غير مناسبة", "سعر واضح. وترى الرسم أولًا."],
      ["كان هناك فرق في السعر", "ترى سعر الصرف والرسم أولًا."],
      ["تحويل المال وحده أمر مزعج", "بموافقتك، يرى التطبيق راتبك عند وصوله."],
      [
        "يظهر المبلغ في الحساب بعد يوم أو يومين",
        "ادفع فورًا عبر آني، خدمة الدفع الفوري في الإمارات.",
      ],
      ["لا أستطيع معرفة ما يتوفّر قبل فتح حساب", "جرّب النموذج قبل أن تسجّل."],
    ],
    photo: "قناة دبي عند الغروب · شهباز خان / Unsplash",
    photoAlt: "أبراج سكنية وجسور مشاة مضاءة بجانب قناة دبي عند الغروب",
  },
} as const;

const values = [188.8, 49, 24] as const;
const sources = [research.remittances, research.cash, research.survey] as const;

export function Problem({ locale }: { locale: LandingLocale }) {
  const copy = problemCopy[locale];
  const [ref, visible] = useVisible<HTMLDivElement>();
  const reduced = useLandingReducedMotion();
  const running = useActiveLoop(visible, reduced);
  const [paused, setPaused] = useState(false);
  return (
    <section
      id="your-month"
      className="landing-section landing-problem"
      aria-labelledby="landing-problem-title"
    >
      <div className="landing-wrap">
        <div className="landing-editorial landing-grid">
          <div className="landing-editorial-copy">
            <h2 id="landing-problem-title">{copy.title}</h2>
            <p className="landing-lead">{copy.intro}</p>
          </div>
          <figure className="landing-editorial-photo">
            <img
              src={dusk}
              width={1040}
              height={780}
              alt={copy.photoAlt}
              loading="lazy"
              decoding="async"
            />
            <figcaption className="landing-source">
              <a href={research.photo}>{copy.photo}</a>
            </figcaption>
          </figure>
        </div>
        <ul className="landing-stats">
          {copy.figures.map(([unit, description, source], index) => (
            <li key={description}>
              <p className="landing-stat">
                <bdi dir="ltr">
                  <Roll value={values[index]!}>{values[index]}</Roll>
                  {index > 0 && unit}
                </bdi>
                {index === 0 && <span>{unit}</span>}
              </p>
              <p>{description}</p>
              <a className="landing-source" href={sources[index]}>
                {source}
              </a>
            </li>
          ))}
        </ul>
        <div className="landing-marquee" ref={ref} data-running={running && !paused}>
          <div className="landing-marquee-top">
            <p className="landing-source">{copy.quoteLabel}</p>
            <button type="button" onClick={() => setPaused(!paused)}>
              {paused ? copy.resume : copy.pause}
            </button>
          </div>
          <div className="landing-marquee-window" tabIndex={0} aria-label={copy.quoteLabel}>
            <div className="landing-marquee-track">
              {[0, 1].map((repeat) => (
                <ul key={repeat} aria-hidden={repeat > 0 || undefined}>
                  {copy.quotes.map(([quote, response]) => (
                    <li key={quote}>
                      <q>{quote}</q>
                      <p>{response}</p>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>
        <PlanBuilder locale={locale} />
      </div>
    </section>
  );
}
