import { research, type LandingLocale } from "./copy";
import { PlanBuilder } from "./plan-builder";
import "./problem.css";

const problemCopy = {
  en: {
    title: "Your salary is monthly. Your life isn’t.",
    figures: [
      [
        "188.8 billion dirhams",
        "Sent abroad through UAE exchange businesses in 2025.",
        "Central Bank of the UAE · Financial Stability Report 2025",
      ],
      [
        "49%",
        "Of regular savers surveyed in the UAE hold savings in cash.",
        "BlackRock · Read on Retirement GCC 2026",
      ],
    ],
  },
  ar: {
    title: "راتبك شهري. ومصاريفك لها مواعيد مختلفة.",
    figures: [
      [
        "188.8 مليار درهم",
        "أُرسلت إلى الخارج عبر شركات الصرافة الإماراتية في 2025.",
        "مصرف الإمارات المركزي · تقرير الاستقرار المالي 2025",
      ],
      [
        "49%",
        "من المدّخرين بانتظام في الاستطلاع الإماراتي يحتفظون بمدّخرات نقدية.",
        "بلاك روك · دراسة التقاعد في الخليج 2026",
      ],
    ],
  },
} as const;

const sources = [research.remittances, research.cash] as const;

export function Problem({ locale }: { locale: LandingLocale }) {
  const copy = problemCopy[locale];
  return (
    <section
      id="how-it-works"
      className="landing-section landing-problem"
      data-landing-theme
      data-theme="light"
      aria-labelledby="landing-problem-title"
    >
      <div className="landing-wrap">
        <h2 id="landing-problem-title">{copy.title}</h2>
        <ul className="landing-stats">
          {copy.figures.map(([value, description, source], index) => (
            <li key={description}>
              <p className="landing-stat">{value}</p>
              <p>{description}</p>
              <a className="landing-source" href={sources[index]}>
                {source}
              </a>
            </li>
          ))}
        </ul>
        <PlanBuilder locale={locale} />
      </div>
    </section>
  );
}
