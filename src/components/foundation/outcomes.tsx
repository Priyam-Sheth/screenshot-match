import { calculateOutcomes, type Fils } from "@/data/scenarios";
import { cn } from "@/lib/utils";
import { ExampleTag, Money } from "./primitives";

export function Outcomes({ monthlyGrow }: { monthlyGrow: Fils }) {
  const outcomes = calculateOutcomes(monthlyGrow);
  const rows = [
    { name: "Bad year", outcome: outcomes.bad, className: "text-loss", symbol: "▼" },
    { name: "Typical year", outcome: outcomes.typical, className: "", symbol: "" },
    { name: "Good year", outcome: outcomes.good, className: "text-gain", symbol: "▲" },
  ];
  return (
    <div className="tr-white-card">
      <p className="tr-outcome-paid">
        You pay in <Money amount={outcomes.paidIn} />
      </p>
      <ul className="tr-outcome-rows">
        {rows.map(({ name, outcome, className, symbol }) => (
          <li key={name} className="tr-outcome-row">
            <strong>{name}</strong>
            <Money amount={outcome.value} />
            <span className={cn("tr-outcome-change", outcome.change !== 0 && className)}>
              {symbol && outcome.change !== 0 && <span aria-hidden="true">{symbol} </span>}
              <Money amount={outcome.change} signed />
            </span>
          </li>
        ))}
      </ul>
      <p className="tr-footnote">
        <span>Illustrative. Past ranges, not a forecast.</span> <ExampleTag />
      </p>
    </div>
  );
}
