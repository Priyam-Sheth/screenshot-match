import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Check } from "@phosphor-icons/react/dist/csr/Check";
import { CaretDown as ChevronDown } from "@phosphor-icons/react/dist/csr/CaretDown";
import { CaretUp as ChevronUp } from "@phosphor-icons/react/dist/csr/CaretUp";
import { WarningCircle as CircleAlert } from "@phosphor-icons/react/dist/csr/WarningCircle";
import { AppShell } from "@/components/layouts/app-shell";
import { PaydaySplit } from "@/components/foundation/payday-split";
import { Button, ExampleTag, Money, Sheet, Stepper } from "@/components/foundation/primitives";
import { useDemo } from "@/context/demo-context";
import type { PlanAmounts } from "@/context/demo-state";
import { fundFor, potNames, scenarios, type PotId, type Story } from "@/data/scenarios";
import { formatMoney } from "@/lib/money";
import { aboveAdviserLimit, balanceMessage, planGap, potOrder } from "@/lib/plan";
import { track } from "@/lib/track";
import { FeeBlock, Lead, PlanGap, PotSummary, Row } from "./parts";
import { Confirmation } from "./confirmation";
import { usePlan } from "./use-plan";

type EditKey = PotId | "leftToSpend";
const label = (k: EditKey) => (k === "leftToSpend" ? "Left to spend" : potNames[k]);

function why(story: Story, pot: PotId) {
  const s = scenarios[story];
  switch (pot) {
    case "bills":
      return "Covers what's due before the next payday.";
    case "home":
      return "Your family transfer and trip home, as you set them.";
    case "safety":
      return (
        <>
          Fills first until you have 3 months of essentials. You have{" "}
          <Money amount={s.safetyBalance} /> of <Money amount={s.safetyTarget} />.
        </>
      );
    case "grow":
      return (
        <>
          What's left after essentials and safety. You can set it to <Money amount={0} />.
        </>
      );
  }
}

function breakdown(story: Story, pot: PotId) {
  const s = scenarios[story];
  if (pot === "bills") return s.bills;
  if (pot === "home") return s.home;
  if (pot === "safety")
    return [
      { name: "Safety balance today", amount: s.safetyBalance },
      { name: "Target", amount: s.safetyTarget },
    ];
  return [{ name: "Fund", amount: s.pots.grow }];
}

function useStoryFocus(story: Story) {
  const { settings, updateSettings } = useDemo();
  useEffect(() => {
    if (settings.story !== story) updateSettings({ story });
  }, [story, settings.story, updateSettings]);
}

export function ProposalScreen({ story }: { story: Story }) {
  useStoryFocus(story);
  const { plan, setPlan } = usePlan(story);
  const { settings, announce } = useDemo();
  const [open, setOpen] = useState<PotId | null>(null);
  const [editing, setEditing] = useState<EditKey | null>(null);
  const gap = planGap(story, plan);
  const salary = scenarios[story].salary;
  useEffect(() => {
    track("proposal_viewed", { story });
  }, [story]);

  const valueOf = (k: EditKey) => (k === "leftToSpend" ? plan.leftToSpend : plan.pots[k]);
  const change = (k: EditKey, aed: number) => {
    const fils = aed * 100;
    const next: PlanAmounts =
      k === "leftToSpend"
        ? { ...plan, leftToSpend: fils }
        : { ...plan, pots: { ...plan.pots, [k]: fils } };
    setPlan(next);
    track("pot_edited", { story, pot: k, amount: fils });
    const gap = balanceMessage(story, next);
    announce(
      `${label(k)} changed to ${formatMoney(fils).visible}.${gap ? ` ${gap}` : " Your plan matches your salary."}`,
    );
  };

  return (
    <AppShell title="Plan" story={story}>
      <div className="tr-stack">
        <h1 className="tr-app-title">Your plan for December</h1>
        <PaydaySplit story={story} pots={plan.pots} leftToSpend={plan.leftToSpend} />
        <ul className="tr-pot-list">
          {potOrder.map((pot) => {
            const expanded = open === pot;
            const panelId = `${pot}-details`;
            return (
              <li key={pot} className="tr-pot-item">
                <div className="tr-pot-item-head">
                  <button
                    type="button"
                    className="tr-pot-toggle"
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    onClick={() => {
                      setOpen(expanded ? null : pot);
                      if (!expanded) track("why_opened", { story, pot });
                    }}
                  >
                    <span className="tr-row-label">{potNames[pot]}</span>
                    <Money amount={plan.pots[pot]} />
                    {expanded ? (
                      <ChevronUp className="tr-icon" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="tr-icon" aria-hidden="true" />
                    )}
                  </button>
                  <Button
                    variant="text"
                    onClick={() => setEditing(pot)}
                    aria-label={`Edit ${potNames[pot]}`}
                  >
                    Edit
                  </Button>
                </div>
                <div id={panelId} hidden={!expanded} className="tr-pot-details">
                  <ul className="tr-rows">
                    {breakdown(story, pot).map((b) => (
                      <Row
                        key={b.name}
                        label={
                          pot === "grow"
                            ? plan.pots.grow
                              ? fundFor(settings.halal)
                              : "Keep Grow as cash (no investing)"
                            : b.name
                        }
                        caption={
                          pot === "grow" && plan.pots.grow ? (
                            <ExampleTag />
                          ) : "note" in b && b.note ? (
                            b.note
                          ) : undefined
                        }
                        value={<Money amount={pot === "grow" ? plan.pots.grow : b.amount} />}
                      />
                    ))}
                  </ul>
                  <p className="tr-why">
                    <strong>Why?</strong> {why(story, pot)}
                  </p>
                </div>
              </li>
            );
          })}
          <li className="tr-pot-item">
            <div className="tr-pot-item-head">
              <span className="tr-pot-toggle tr-pot-static">
                <span className="tr-row-label">Left to spend</span>
                <Money amount={plan.leftToSpend} />
              </span>
              <Button
                variant="text"
                onClick={() => setEditing("leftToSpend")}
                aria-label="Edit Left to spend"
              >
                Edit
              </Button>
            </div>
          </li>
        </ul>
        <div className="tr-total">
          <span className="tr-row-label">Salary</span>
          <Money amount={salary} />
        </div>
        {gap !== 0 && (
          <p className="tr-error tr-status" id="plan-gap">
            <CircleAlert className="tr-icon" aria-hidden="true" />
            <span>
              <PlanGap gap={gap} />
            </span>
          </p>
        )}
        <Sheet
          title={editing ? `Edit ${label(editing)}` : "Edit"}
          open={editing !== null}
          onOpenChange={(o) => {
            if (!o) setEditing(null);
          }}
        >
          {editing && (
            <div className="tr-stack">
              <Stepper
                label={`${label(editing)} in dirhams`}
                value={valueOf(editing) / 100}
                min={0}
                max={salary / 100}
                step={50}
                onChange={(v) => change(editing, v)}
              />
              {gap !== 0 ? (
                <p className="tr-error">
                  <PlanGap gap={gap} />
                </p>
              ) : (
                <p className="tr-status">
                  <Check className="tr-icon" aria-hidden="true" /> Your plan matches your salary.
                </p>
              )}
              <Button onClick={() => setEditing(null)}>Done</Button>
            </div>
          )}
        </Sheet>
        <div className="tr-actions">
          <Button asChild variant="secondary">
            <Link to="/app/$story/shadow" params={{ story }}>
              Try with <Money amount={0} />
            </Link>
          </Button>
          {gap !== 0 ? (
            <Button disabled aria-describedby="plan-gap">
              Review plan
            </Button>
          ) : (
            <Button asChild>
              <Link to="/app/$story/review" params={{ story }}>
                Review plan
              </Link>
            </Button>
          )}
        </div>
      </div>
    </AppShell>
  );
}

export function ReviewContent({ story }: { story: Story }) {
  const { plan } = usePlan(story);
  const { settings } = useDemo();
  const gap = planGap(story, plan);
  return (
    <div className="tr-stack">
      <h1 className="tr-app-title">Review before you approve</h1>
      <section aria-labelledby="summary-heading" className="tr-block">
        <h2 id="summary-heading" className="tr-h3">
          Your December plan
        </h2>
        <PotSummary plan={plan} />
      </section>
      <FeeBlock grow={plan.pots.grow} />
      {story === "farah" ? (
        <section aria-labelledby="protected-heading" className="tr-block">
          <h2 id="protected-heading" className="tr-h3">
            Protected
          </h2>
          <ul className="tr-rows">
            {settings.protectedItems
              .filter((i) => i.on)
              .map((i) => (
                <Row
                  key={i.id}
                  label={i.name}
                  caption={i.note}
                  value={<Money amount={i.amount} />}
                />
              ))}
          </ul>
        </section>
      ) : (
        <section aria-labelledby="halal-heading" className="tr-block">
          <h2 id="halal-heading" className="tr-h3">
            Halal
          </h2>
          <ul className="tr-rows">
            <Row
              label={`Halal: ${settings.halal === "yes" ? "Yes" : settings.halal === "no" ? "No" : "Not sure yet"}`}
              caption={
                plan.pots.grow ? (
                  <>
                    <span>{fundFor(settings.halal)}</span> <ExampleTag />
                  </>
                ) : (
                  "Keep Grow as cash (no investing)"
                )
              }
              value=""
            />
          </ul>
          <Button asChild variant="text" className="tr-self-start">
            <Link to="/app/arjun/questions">Edit answers</Link>
          </Button>
        </section>
      )}
      {gap !== 0 && (
        <p className="tr-error" id="review-gap">
          <PlanGap gap={gap} />
        </p>
      )}
      <Button asChild variant="text" className="tr-self-start">
        <Link to="/app/$story/proposal" params={{ story }}>
          Edit plan
        </Link>
      </Button>
      <div className="tr-actions">
        <Button asChild variant="secondary">
          <Link to="/app/$story/shadow" params={{ story }}>
            Try with <Money amount={0} />
          </Link>
        </Button>
        {gap !== 0 ? (
          <Button disabled aria-describedby="review-gap">
            Approve plan
          </Button>
        ) : (
          <Button asChild>
            <Link
              id="approve-plan"
              to="/app/$story/approve"
              params={{ story }}
              onClick={() => track("approve_opened", { story })}
            >
              Approve plan
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}

export function ReviewScreen({ story }: { story: Story }) {
  useStoryFocus(story);
  return (
    <AppShell title="Review" story={story}>
      <ReviewContent story={story} />
    </AppShell>
  );
}

export function ShadowScreen({ story }: { story: Story }) {
  useStoryFocus(story);
  const { plan } = usePlan(story);
  const s = scenarios[story];
  useEffect(() => {
    track("shadow_started", { story });
  }, [story]);
  const events = [
    { day: 0, label: "Payday", date: "28 Dec 2026" },
    { day: 2, label: "Rent", date: "30 Dec 2026" },
    ...(story === "farah" ? [{ day: 9, label: "School fees", date: "6 Jan 2027" }] : []),
    { day: 15, label: "Mid-month check", date: "12 Jan 2027" },
    { day: 31, label: "Next payday", date: "28 Jan 2027" },
  ];
  const would: { name: string; amount: number }[] = [
    { name: "Bills", amount: plan.pots.bills },
    { name: "Home", amount: plan.pots.home },
    { name: "Safety", amount: s.safetyBalance + plan.pots.safety },
    { name: "Grow", amount: plan.pots.grow },
    { name: "Left to spend", amount: plan.leftToSpend },
  ];
  return (
    <AppShell
      title={
        <>
          Try with <Money amount={0} />
        </>
      }
      story={story}
    >
      <div className="tr-stack">
        <h1 className="tr-app-title">
          30 days with <Money amount={0} />
        </h1>
        <div className="tr-block">
          <div
            role="img"
            className="tr-timeline"
            aria-label={`Timeline: ${events.map((e) => `${e.label} on ${e.date}`).join(", ")}.`}
          >
            <div className="tr-timeline-track" aria-hidden="true" />
            {events.map((e) => (
              <span
                key={e.label}
                className="tr-timeline-marker"
                style={{ insetInlineStart: `${(e.day / 31) * 100}%` }}
                aria-hidden="true"
              >
                <span className="tr-timeline-dot" />
              </span>
            ))}
          </div>
          <ul className="sr-only">
            {events.map((e) => (
              <li key={e.label}>
                {e.label}: {e.date}
              </li>
            ))}
          </ul>
          <ul className="tr-timeline-legend" aria-hidden="true">
            {events.map((e) => (
              <li key={e.label}>
                <strong>{e.label}</strong> <span>{e.date}</span>
              </li>
            ))}
          </ul>
        </div>
        <section aria-labelledby="would-heading" className="tr-block">
          <h2 id="would-heading" className="tr-h3">
            After 30 days
          </h2>
          <ul className="tr-rows">
            {would.map((w) => (
              <Row
                key={w.name}
                label={w.name}
                caption="Would have"
                value={<Money amount={w.amount} />}
              />
            ))}
          </ul>
        </section>
        <Lead lead="Nothing has moved." rest="Your money stays where it is." />
        <div className="tr-actions">
          <Button asChild variant="secondary">
            <Link to="/app/$story/review" params={{ story }}>
              Back to review
            </Link>
          </Button>
          <Button asChild>
            <Link
              to="/app/$story/approve"
              params={{ story }}
              onClick={() => track("approve_opened", { story, from: "shadow" })}
            >
              Approve this plan
            </Link>
          </Button>
        </div>
      </div>
    </AppShell>
  );
}

export function ApproveScreen({ story }: { story: Story }) {
  useStoryFocus(story);
  const { plan } = usePlan(story);
  const { settings, updateSettings, announce } = useDemo();
  const navigate = useNavigate();
  const [approved, setApproved] = useState(false);
  const gap = planGap(story, plan);
  const adviser = aboveAdviserLimit(plan, settings.limits);

  const approve = (method: string) => {
    setApproved(true);
    updateSettings({ approvedPlan: { story, ...plan }, skippedMonth: false });
    track("plan_approved", { story, method });
    setTimeout(() => navigate({ to: "/app/home" }), 700);
  };
  const cancel = () => {
    if (approved) return;
    announce("Nothing has changed");
    track("plan_cancelled", { story });
    navigate({ to: "/app/$story/review", params: { story } });
  };

  return (
    <AppShell title="Review" story={story}>
      <ReviewContent story={story} />
      <Sheet
        title="What changes"
        open
        onOpenChange={(o) => {
          if (!o) cancel();
        }}
      >
        <div className="tr-stack">
          <PotSummary plan={plan} />
          <FeeBlock grow={plan.pots.grow} />
          <p className="tr-status">
            {adviser ? (
              <>
                <CircleAlert className="tr-icon" aria-hidden="true" /> Above your limits: this goes
                to your adviser
              </>
            ) : (
              <>
                <Check className="tr-icon" aria-hidden="true" /> Within your limits
              </>
            )}
          </p>
          {gap !== 0 || adviser ? (
            <>
              {gap !== 0 && (
                <p className="tr-error">
                  <PlanGap gap={gap} />
                </p>
              )}
              <Button variant="text" onClick={cancel}>
                Cancel
              </Button>
            </>
          ) : (
            <Confirmation onConfirm={approve} onCancel={cancel} success="Plan approved" />
          )}
        </div>
      </Sheet>
    </AppShell>
  );
}

export function HomeScreen() {
  const { settings, updateSettings, announce } = useDemo();
  const [toast, setToast] = useState(false);
  const approved = settings.approvedPlan;
  const skip = () => {
    updateSettings({ skippedMonth: true });
    setToast(true);
    track("month_skipped", {});
  };
  const undo = () => {
    updateSettings({ skippedMonth: false });
    setToast(false);
    announce("Next month is back on");
  };
  return (
    <AppShell title="Home" story={settings.story}>
      <div className="tr-stack">
        <h1 className="tr-app-title">Home</h1>
        {approved ? (
          <section aria-labelledby="active-heading" className="tr-card">
            <h2 id="active-heading" className="tr-h3">
              <Check className="tr-icon" aria-hidden="true" /> December plan approved
            </h2>
            <p className="tr-caption-secondary">Next payday 28 Jan 2027</p>
            <PotSummary plan={approved} />
            {settings.skippedMonth && !toast && (
              <p className="tr-caption-secondary">
                Next month skipped. Your plan resumes on 28 Feb 2027.
              </p>
            )}
          </section>
        ) : (
          <p className="tr-lead">
            <strong>No plan approved yet.</strong> <span>Nothing has moved.</span>
          </p>
        )}
        <div className="tr-stack">
          <Button asChild variant="secondary">
            <Link to="/app/$story/proposal" params={{ story: approved?.story ?? settings.story }}>
              Edit plan
            </Link>
          </Button>
          {approved && !settings.skippedMonth && (
            <Button variant="text" onClick={skip}>
              Skip next month
            </Button>
          )}
        </div>
        {toast && (
          <div className="tr-inline-status" role="status">
            <span>Next month skipped. Your plan resumes on 28 Feb 2027.</span>
            <Button variant="text" onClick={undo}>
              Undo
            </Button>
          </div>
        )}
      </div>
    </AppShell>
  );
}
