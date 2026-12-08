import type { ReactNode } from "react";
import { Money } from "@/components/foundation/primitives";
import type { PlanAmounts } from "@/context/demo-state";
import { calculateFees, potNames, type Fils } from "@/data/scenarios";
import { potOrder } from "@/lib/plan";

export function Lead({ lead, rest }: { lead: string; rest?: string }) {
  return (
    <p className="tr-lead">
      <strong>{lead}</strong>
      {rest ? <span> {rest}</span> : null}
    </p>
  );
}

export function Row({
  label,
  caption,
  value,
}: {
  label: ReactNode;
  caption?: ReactNode;
  value: ReactNode;
}) {
  return (
    <li className="tr-row">
      <span className="tr-row-text">
        <span className="tr-row-label">{label}</span>
        {caption ? <span className="tr-caption-secondary">{caption}</span> : null}
      </span>
      <span className="tr-row-value">{value}</span>
    </li>
  );
}

export function PotSummary({ plan }: { plan: PlanAmounts }) {
  return (
    <ul className="tr-rows">
      {potOrder.map((pot) => (
        <Row key={pot} label={potNames[pot]} value={<Money amount={plan.pots[pot]} />} />
      ))}
      <Row label="Left to spend" value={<Money amount={plan.leftToSpend} />} />
    </ul>
  );
}

export function PlanGap({ gap }: { gap: Fils }) {
  return (
    <>
      {gap > 0 ? "Add" : "Remove"} <Money amount={Math.abs(gap)} /> to match your salary.
    </>
  );
}

export function FeeBlock({ grow }: { grow: number }) {
  const fees = calculateFees(grow);
  return (
    <section aria-labelledby="fees-heading" className="tr-block">
      <div className="tr-block-head">
        <h2 id="fees-heading" className="tr-h3">
          What this costs you
        </h2>
      </div>
      <ul className="tr-rows">
        <Row label="Plan fee" value={<Money amount={fees.plan} />} />
        <Row
          label="Currency conversion"
          caption="0.25% of the amount converted"
          value={<Money amount={fees.conversion} />}
        />
        <Row
          label="Fund running cost"
          caption="0.20% a year, this month's share"
          value={<Money amount={fees.fund} />}
        />
        <Row label={<strong>Total this month</strong>} value={<Money amount={fees.total} />} />
      </ul>
      <p className="tr-caption-secondary">Rates and fees are illustrative.</p>
    </section>
  );
}
