import { useId, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Minus } from "@phosphor-icons/react/dist/csr/Minus";
import { Plus } from "@phosphor-icons/react/dist/csr/Plus";
import { Button, Money, Ring, VisuallyHidden } from "@/components/foundation/primitives";
import { PaydaySplit } from "@/components/foundation/payday-split";
import { Outcomes } from "@/components/foundation/outcomes";
import { TrustRows, trustCopy } from "@/components/foundation/trust-rows";
import { initialPlan, planPartIds, planPartNames, type PlanPartId } from "@/data/app-demo";
import { scenarios } from "@/data/scenarios";
import { planTransferFee } from "@/state/store";
import { cn } from "@/lib/utils";

function CopyWithMoney({ text }: { text: string }) {
  return text
    .split(/AED (\d[\d,]*(?:\.\d{2})?)/)
    .map((part, index) =>
      index % 2 === 0 ? (
        part
      ) : (
        <Money key={index} amount={Math.round(Number(part.replaceAll(",", "")) * 100)} />
      ),
    );
}

/** "**Lead.** rest" renders the lead in ink and the rest in secondary text. */
function Line({ text }: { text: string }) {
  const match = /^\*\*(.+?)\*\*\s?(.*)$/.exec(text);
  return (
    <li className="tr-line">
      <strong>
        <CopyWithMoney text={match?.[1] ?? text} />
      </strong>
      {match?.[2] ? (
        <span>
          {" "}
          <CopyWithMoney text={match[2]} />
        </span>
      ) : null}
    </li>
  );
}

function Section({
  id,
  title,
  lines,
  visual,
  flip = false,
  dark = false,
}: {
  id?: string;
  title: ReactNode;
  lines: readonly string[];
  visual: ReactNode;
  flip?: boolean;
  dark?: boolean;
}) {
  const fallbackId = useId();
  const headingId = `${id ?? fallbackId}-heading`;
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn("tr-section", dark && "tr-section-dark")}
    >
      <div className={cn("tr-section-inner", flip && "tr-section-flip")}>
        <div className="tr-section-text">
          <h2 id={headingId} className="tr-h2">
            {typeof title === "string" ? <CopyWithMoney text={title} /> : title}
          </h2>
          <ul className="tr-lines">
            {lines.map((l) => (
              <Line key={l} text={l} />
            ))}
          </ul>
        </div>
        <div className="tr-section-visual">{visual}</div>
      </div>
    </section>
  );
}

export function Hero() {
  return (
    <section className="tr-hero" aria-labelledby="hero-heading">
      <div className="tr-hero-inner">
        <div className="tr-hero-text">
          <h1 id="hero-heading" className="tr-display">
            Where did last month's salary go?
          </h1>
          <p className="tr-hero-lead">
            <strong>Trade Republic now plans your salary the moment it lands.</strong> In dirhams,
            with every fee shown first.
          </p>
          <div className="tr-hero-actions">
            <Button asChild className="tr-button-inverse">
              <Link to="/app" data-app-launch>
                Open the app
              </Link>
            </Button>
            <a href="#payday" className="tr-button tr-button-text tr-on-ink">
              How it works
            </a>
          </div>
        </div>
        <div className="tr-hero-visual">
          <PaydaySplit story="arjun" />
        </div>
      </div>
    </section>
  );
}

const arjun = scenarios.arjun;
const parts = initialPlan("arjun");
const fee = planTransferFee(parts);
const covers: Record<PlanPartId, string> = {
  bills: arjun.bills.map((b) => b.name).join(", "),
  family: "Transfer to your saved recipient",
  safety: "3 months of essentials",
  grow: "Starter plan",
};
const pct = (amount: number) => Math.round((amount / arjun.salary) * 100);

function PlanCard() {
  return (
    <div className="tr-visual-panel">
      <ul className="tr-pot-rows">
        {planPartIds.map((pot) => (
          <li key={pot} className="tr-pot-row">
            <Ring percentage={pct(parts[pot])} label={`${planPartNames[pot]} share of salary`} />
            <span className="tr-pot-text">
              <strong>{planPartNames[pot]}</strong>
              <span className="tr-caption-secondary">{covers[pot]}</span>
            </span>
            <span className="tr-pot-figures">
              <Money amount={parts[pot]} />
              <span className="tr-caption-secondary">{pct(parts[pot])}%</span>
            </span>
          </li>
        ))}
        <li className="tr-pot-row tr-pot-row-plain">
          <span className="tr-caption-secondary">Family transfer fee</span>
          <Money amount={fee} />
        </li>
        <li className="tr-pot-row tr-pot-row-plain">
          <span className="tr-pot-text">
            <strong>Left to spend</strong>
          </span>
          <Money amount={arjun.leftToSpend - fee} />
        </li>
      </ul>
    </div>
  );
}

function OutcomeCard() {
  return (
    <div className="tr-visual-panel">
      <Outcomes monthlyGrow={arjun.pots.grow} />
    </div>
  );
}

function TimelineCard() {
  const markers = [
    { day: 1, label: "Payday" },
    { day: 3, label: "Rent" },
    { day: 15, label: "Mid-month check" },
    { day: 30, label: "Next payday" },
  ];
  const pos = (day: number) => `${((day - 1) / 29) * 100}%`;
  return (
    <div className="tr-visual-panel">
      <div className="tr-white-card">
        <h3 className="tr-card-title">
          <Money amount={0} /> moved
        </h3>
        <div
          role="img"
          aria-label={`30-day trial timeline: ${markers.map(({ day, label }) => `day ${day}, ${label}`).join("; ")}. AED 0 moved.`}
          className="tr-timeline"
        >
          <div className="tr-timeline-track" aria-hidden="true" />
          {markers.map((m) => (
            <span
              key={m.day}
              className="tr-timeline-marker"
              style={{ insetInlineStart: pos(m.day) }}
              aria-hidden="true"
            >
              <span className="tr-timeline-dot" />
            </span>
          ))}
        </div>
        <ul className="tr-timeline-legend">
          {markers.map((m) => (
            <li key={m.day}>
              <strong>Day {m.day}</strong> <span>{m.label}</span>
            </li>
          ))}
        </ul>
        <p className="tr-timeline-ends" aria-hidden="true">
          <span>Day 1</span>
          <span>Day 30</span>
        </p>
      </div>
    </div>
  );
}

function TrustCard() {
  return (
    <div className="tr-visual-panel tr-visual-panel-dark">
      <div className="tr-white-card tr-sheet-card">
        <span className="tr-sheet-grabber" aria-hidden="true" />
        <h3 className="tr-card-title">Check us before you trust us</h3>
        <TrustRows />
      </div>
    </div>
  );
}

export function Payday() {
  return (
    <Section
      id="payday"
      title="Payday, planned"
      visual={<PlanCard />}
      lines={[
        "**Your salary lands at any UAE bank.** We see it through AlTareq Open Finance, only with your consent.",
        "**Your payday plan appears before the spending starts.** Bills, Family, Safety and Grow, each with its reason.",
        "**Rent, school fees and trips home stay protected.** The plan works around them.",
        "**Change any number.** Or set Grow to AED 0.",
      ]}
    />
  );
}
export function BadYear() {
  return (
    <Section
      flip
      title="See the bad year first"
      visual={<OutcomeCard />}
      lines={[
        "**Start from AED 100 a month.** One plan, three questions, no product menu.",
        "**The bad year comes first.** Then the typical year, then the good one, in dirhams.",
        "**Every fee before you approve.** Plan fee, currency conversion and fund cost, in AED.",
        "**Halal by choice.** Tell us once and every plan follows it.",
      ]}
    />
  );
}
export function TryZero() {
  return (
    <Section
      title={
        <>
          Try it with <Money amount={0} />
        </>
      }
      visual={<TimelineCard />}
      lines={[
        "**Run your plan for 30 days without moving a dirham.**",
        "**See what each part would have done.** Then approve it, change it, or walk away.",
        "**Skip any month.** No penalty, no questions.",
      ]}
    />
  );
}
export function Trust() {
  return (
    <Section
      dark
      flip
      title="Check us before you trust us"
      visual={<TrustCard />}
      lines={trustCopy}
    />
  );
}

const faqs = [
  [
    "What does a plan cost?",
    "The plan fee is AED 0. Currency conversion and fund running costs are shown in AED before you approve. Final pricing is published at launch.",
  ],
  [
    "Do I have to invest?",
    "No. You can set Grow to AED 0, try your plan for 30 days with AED 0, or skip any month.",
  ],
  [
    "Can I lose money?",
    "Yes. Investments can fall in value. That is why every plan shows the bad year first.",
  ],
  [
    "Is there a halal option?",
    "Yes. Choose halal once and every plan uses Sharia-screened funds. Screening details are published at launch.",
  ],
  [
    "How do you see my salary?",
    "Only if you connect your bank through AlTareq, the UAE's Open Finance system. You choose what we can see and you can disconnect at any time.",
  ],
  [
    "What happens to my money if Trade Republic closes?",
    "Your investments are held by a custodian bank in your name, separate from our own money. Full details are published at launch.",
  ],
] as const;

export function Faq() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section id="faq" aria-labelledby="faq-heading" className="tr-section">
      <div className="tr-faq">
        <h2 id="faq-heading" className="tr-h2">
          FAQ
        </h2>
        <ul className="tr-faq-list">
          {faqs.map(([q, a], i) => {
            const expanded = open === i;
            return (
              <li key={q} className="tr-faq-item">
                <h3>
                  <button
                    type="button"
                    className="tr-faq-button"
                    aria-expanded={expanded}
                    aria-controls={`faq-${i}`}
                    id={`faq-q-${i}`}
                    onClick={() => setOpen(expanded ? null : i)}
                  >
                    <span>{q}</span>
                    {expanded ? (
                      <Minus className="tr-icon" aria-hidden="true" />
                    ) : (
                      <Plus className="tr-icon" aria-hidden="true" />
                    )}
                  </button>
                </h3>
                <div
                  id={`faq-${i}`}
                  role="region"
                  aria-labelledby={`faq-q-${i}`}
                  hidden={!expanded}
                  className="tr-faq-answer"
                >
                  <p>
                    <CopyWithMoney text={a} />
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
        <Link to="/app" search={{ help: true }} className="tr-button tr-button-text tr-faq-help">
          Help centre
        </Link>
      </div>
    </section>
  );
}
