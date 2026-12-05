import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Landmark, Minus, PhoneOff, Plus, ReceiptText, ShieldCheck } from "lucide-react";
import { Button, ExampleTag, Money, Ring, VisuallyHidden } from "@/components/foundation/primitives";
import { PaydaySplit } from "@/components/foundation/payday-split";
import { calculateOutcomes, potNames, scenarios, type PotId } from "@/data/scenarios";
import { cn } from "@/lib/utils";

/** "**Lead.** rest" renders the lead in ink and the rest in secondary text. */
function Line({ text }: { text: string }) {
  const match = /^\*\*(.+?)\*\*\s?(.*)$/.exec(text);
  return (
    <li className="tr-line">
      <strong>{match ? match[1] : text}</strong>
      {match?.[2] ? <span> {match[2]}</span> : null}
    </li>
  );
}

function Section({ id, title, lines, visual, flip = false, dark = false }: { id?: string; title: string; lines: readonly string[]; visual: ReactNode; flip?: boolean; dark?: boolean }) {
  const headingId = `${id ?? title.replace(/\W+/g, "-").toLowerCase()}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className={cn("tr-section", dark && "tr-section-dark")}>
      <div className={cn("tr-section-inner", flip && "tr-section-flip")}>
        <div className="tr-section-text">
          <h2 id={headingId} className="tr-h2">{title}</h2>
          <ul className="tr-lines">{lines.map((l) => <Line key={l} text={l} />)}</ul>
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
          <h1 id="hero-heading" className="tr-display">Where did last month's salary go?</h1>
          <p className="tr-hero-lead">
            <strong>Trade Republic now plans your salary the moment it lands.</strong> In AED, with every fee shown first.
          </p>
          <div className="tr-hero-actions">
            <Button asChild className="tr-button-inverse"><Link to="/app">See your payday plan</Link></Button>
            <a href="#payday" className="tr-button tr-button-text tr-on-ink">How it works</a>
          </div>
        </div>
        <div className="tr-hero-visual"><PaydaySplit story="arjun" /></div>
      </div>
    </section>
  );
}

const arjun = scenarios.arjun;
const covers: Record<PotId, string> = {
  bills: arjun.bills.map((b) => b.name).join(", "),
  home: arjun.home.map((b) => b.name).join(", "),
  safety: "3 months of essentials",
  grow: "Starter plan",
};
const pct = (amount: number) => Math.round((amount / arjun.salary) * 100);

function PotsCard() {
  const order: PotId[] = ["bills", "home", "safety", "grow"];
  return (
    <div className="tr-visual-panel">
      <ul className="tr-pot-rows">
        {order.map((pot) => (
          <li key={pot} className="tr-pot-row">
            <Ring percentage={pct(arjun.pots[pot])} label={`${potNames[pot]} share of salary`} />
            <span className="tr-pot-text"><strong>{potNames[pot]}</strong><span className="tr-caption-secondary">{covers[pot]}</span></span>
            <span className="tr-pot-figures"><Money amount={arjun.pots[pot]} /><span className="tr-caption-secondary">{pct(arjun.pots[pot])}%</span></span>
          </li>
        ))}
        <li className="tr-pot-row tr-pot-row-plain">
          <span className="tr-pot-text"><strong>Left to spend</strong></span>
          <Money amount={arjun.leftToSpend} />
        </li>
      </ul>
    </div>
  );
}

function OutcomeCard() {
  const o = calculateOutcomes(20_000);
  const rows = [
    { name: "Bad year", v: o.bad, cls: "text-loss", symbol: "▼" },
    { name: "Typical year", v: o.typical, cls: "", symbol: "" },
    { name: "Good year", v: o.good, cls: "text-gain", symbol: "▲" },
  ];
  return (
    <div className="tr-visual-panel">
      <div className="tr-white-card">
        <p className="tr-outcome-paid">You pay in <Money amount={o.paidIn} /></p>
        <ul className="tr-outcome-rows">
          {rows.map((r) => (
            <li key={r.name} className="tr-outcome-row">
              <strong>{r.name}</strong>
              <Money amount={r.v.value} />
              <span className={cn("tr-outcome-change", r.cls)}>
                {r.symbol && <span aria-hidden="true">{r.symbol} </span>}
                <Money amount={r.v.change} signed />
              </span>
            </li>
          ))}
        </ul>
        <p className="tr-footnote"><span>Illustrative. Past ranges, not a forecast.</span> <ExampleTag /></p>
      </div>
    </div>
  );
}

function TimelineCard() {
  const markers = [{ day: 1, label: "Payday" }, { day: 3, label: "Rent" }, { day: 10, label: "School fees" }];
  const pos = (day: number) => `${((day - 1) / 29) * 100}%`;
  return (
    <div className="tr-visual-panel">
      <div className="tr-white-card">
        <h3 className="tr-card-title"><Money amount={0} /> moved</h3>
        <div role="img" aria-label="30-day trial timeline: payday on day 1, rent on day 3, school fees on day 10. AED 0 moved." className="tr-timeline">
          <div className="tr-timeline-track" aria-hidden="true" />
          {markers.map((m) => (
            <span key={m.day} className="tr-timeline-marker" style={{ insetInlineStart: pos(m.day) }} aria-hidden="true">
              <span className="tr-timeline-dot" />
            </span>
          ))}
        </div>
        <ul className="tr-timeline-legend">{markers.map((m) => <li key={m.day}><strong>Day {m.day}</strong> <span>{m.label}</span></li>)}</ul>
        <p className="tr-timeline-ends" aria-hidden="true"><span>Day 1</span><span>Day 30</span></p>
      </div>
    </div>
  );
}

function TrustCard() {
  const items = [
    { icon: Landmark, text: "CMA register" },
    { icon: ShieldCheck, text: "Held in your name by a custodian bank" },
    { icon: PhoneOff, text: "We never ask for a transfer by call or message" },
    { icon: ReceiptText, text: "Every fee in AED before approval" },
  ];
  return (
    <div className="tr-visual-panel tr-visual-panel-dark">
      <div className="tr-white-card tr-sheet-card">
        <span className="tr-sheet-grabber" aria-hidden="true" />
        <h3 className="tr-card-title">Check us before you trust us</h3>
        <ul className="tr-trust-list">
          {items.map(({ icon: Icon, text }) => <li key={text}><Icon className="tr-icon" aria-hidden="true" /><span>{text}</span></li>)}
        </ul>
      </div>
    </div>
  );
}

export function Payday() {
  return <Section id="payday" title="Payday, planned" visual={<PotsCard />} lines={[
    "**Your salary lands at any UAE bank.** We see it through AlTareq Open Finance, only with your consent.",
    "**A plan appears before the spending starts.** Bills, Home, Safety and Grow, each with its reason.",
    "**Rent, school fees and trips home stay protected.** The plan works around them.",
    "**Change any number.** Or set Grow to AED 0.",
  ]} />;
}
export function BadYear() {
  return <Section flip title="See the bad year first" visual={<OutcomeCard />} lines={[
    "**Start from AED 100 a month.** One plan, three questions, no product menu.",
    "**The bad year comes first.** Then the typical year, then the good one, in dirhams.",
    "**Every fee before you approve.** Plan fee, currency conversion and fund cost, in AED.",
    "**Halal by choice.** Tell us once and every plan follows it.",
  ]} />;
}
export function TryZero() {
  return <Section title="Try it with AED 0" visual={<TimelineCard />} lines={[
    "**Run your plan for 30 days without moving a dirham.**",
    "**See what each pot would have done.** Then approve it, change it, or walk away.",
    "**Skip any month.** No penalty, no questions.",
  ]} />;
}
export function Trust() {
  return <Section dark flip title="Check us before you trust us" visual={<TrustCard />} lines={[
    "**Look us up on the CMA register.** Licence details are published at launch.",
    "**Your investments are held in your name by a custodian bank,** separate from Trade Republic's own money.",
    "**We will never call or message you to ask for a transfer.** If someone does, it isn't us.",
    "**Every fee in AED before every approval.** No currency surprises.",
  ]} />;
}

const faqs = [
  ["What does a plan cost?", "The plan fee is AED 0. Currency conversion and fund running costs are shown in AED before you approve. Final pricing is published at launch."],
  ["Do I have to invest?", "No. You can set Grow to AED 0, try your plan for 30 days with AED 0, or skip any month."],
  ["Can I lose money?", "Yes. Investments can fall in value. That is why every plan shows the bad year first."],
  ["Is there a halal option?", "Yes. Choose halal once and every plan uses Sharia-screened funds. Screening details are published at launch."],
  ["How do you see my salary?", "Only if you connect your bank through AlTareq, the UAE's Open Finance system. You choose what we can see and you can disconnect at any time."],
  ["What happens to my money if Trade Republic closes?", "Your investments are held by a custodian bank in your name, separate from our own money. Full details are published at launch."],
] as const;

export function Faq() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section id="faq" aria-labelledby="faq-heading" className="tr-section">
      <div className="tr-faq">
        <h2 id="faq-heading" className="tr-h2">FAQ</h2>
        <ul className="tr-faq-list">
          {faqs.map(([q, a], i) => {
            const expanded = open === i;
            return (
              <li key={q} className="tr-faq-item">
                <h3>
                  <button type="button" className="tr-faq-button" aria-expanded={expanded} aria-controls={`faq-${i}`} id={`faq-q-${i}`} onClick={() => setOpen(expanded ? null : i)}>
                    <span>{q}</span>
                    {expanded ? <Minus className="tr-icon" aria-hidden="true" /> : <Plus className="tr-icon" aria-hidden="true" />}
                  </button>
                </h3>
                <div id={`faq-${i}`} role="region" aria-labelledby={`faq-q-${i}`} hidden={!expanded} className="tr-faq-answer"><p>{a}</p></div>
              </li>
            );
          })}
        </ul>
        <Link to="/app" search={{ help: true }} className="tr-button tr-button-text tr-faq-help">Help centre</Link>
      </div>
    </section>
  );
}
