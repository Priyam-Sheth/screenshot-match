import { calculateOutcomes, type Fils } from "@/data/scenarios";
import { cn } from "@/lib/utils";
import { useCopy } from "@/i18n/language";
import { Money } from "./primitives";

export function Outcomes({ monthlyGrow }: { monthlyGrow: Fils }) {
  const t = useCopy();
  const outcomes = calculateOutcomes(monthlyGrow);
  const rows = [
    { name: "Bad year", outcome: outcomes.bad, className: "text-loss", symbol: "▼" },
    { name: "Typical year", outcome: outcomes.typical, className: "", symbol: "" },
    { name: "Good year", outcome: outcomes.good, className: "text-gain", symbol: "▲" },
  ];
  return (
    <div className="tr-white-card">
      <p className="tr-outcome-paid">
        {t("You pay in")} <Money amount={outcomes.paidIn} />
      </p>
      <ul className="tr-outcome-rows">
        {rows.map(({ name, outcome, className, symbol }) => (
          <li key={name} className="tr-outcome-row">
            <strong>{t(name)}</strong>
            <Money amount={outcome.value} />
            <span className={cn("tr-outcome-change", outcome.change !== 0 && className)}>
              {symbol && outcome.change !== 0 && <span aria-hidden="true">{symbol} </span>}
              <Money amount={outcome.change} signed />
            </span>
          </li>
        ))}
      </ul>
      <p className="tr-footnote">
        <span>{t("Illustrative past ranges.")}</span>
      </p>
    </div>
  );
}
