import { PaydayChart } from "@/components/foundation/payday-chart";
import { planNames, type LandingLocale } from "./copy";
import { LandingMoney } from "./money";

export function PlanRing({
  locale,
  values,
  salary,
}: {
  locale: LandingLocale;
  values: readonly number[];
  salary: number;
}) {
  const description = planNames[locale]
    .map(
      (name, index) => `${name} ${salary ? Math.round(((values[index] ?? 0) * 100) / salary) : 0}%`,
    )
    .join(", ");
  return (
    <div className="landing-ring">
      <PaydayChart values={values} salary={salary} description={description}>
        <small>{locale === "ar" ? "يوم الراتب" : "Payday plan"}</small>
        <strong>
          <LandingMoney locale={locale} value={salary} />
        </strong>
      </PaydayChart>
    </div>
  );
}
