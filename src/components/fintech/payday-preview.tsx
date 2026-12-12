import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { AmountText, Button, Group, HoldToConfirm, ListRow } from "@/components/ui/app-kit";
import { FaceDialog } from "@/components/layouts/app-device";
import { planPartIds, planPartNames, initialPlan } from "@/data/app-demo";
import { demoDates } from "@/data/demo-month";
import { scenarios } from "@/data/scenarios";
import { useCopy, useLanguage } from "@/i18n/language";
import { gregorianDate } from "@/lib/uae-dates";
import { fitPlanToSalary, planRemainder, planWithinLimits, salaryFor } from "@/state/payday-plan";
import { useAppStore, useWallet } from "@/state/store";
import { BillsBreakdown, GrowBreakdown, PaydayRing, PlanFees } from "./payday";
import { goldShareOf } from "@/lib/gold";
import { Action, Screen } from "./shared";
import { allocateBigPayments } from "@/lib/big-payments";
import { paydayDateLabel } from "@/lib/payday-status";
import { salaryShares } from "@/lib/format/percent";
import { PlanPartAmount } from "./percent-display";

export function PaydayPreview() {
  const t = useCopy();
  const language = useLanguage();
  const story = useAppStore((state) => state.story);
  const demoNow = useAppStore((state) => state.demoNow);
  const signed = useAppStore((state) => state.preapprovals[state.story]);
  const wallet = useWallet();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(false);
  const [notice, setNotice] = useState<{ day: string; text: string } | null>(null);
  const early = demoNow < demoDates.payday;
  const queued = early && Boolean(signed);
  const held = wallet.planHeld === true;
  const salary = salaryFor(story, wallet);
  const draft = held
    ? fitPlanToSalary(wallet.draft, salary)
    : ((early ? signed?.draft : undefined) ?? wallet.draft);
  const spend = planRemainder(story, { ...wallet, draft });
  const shares = salaryShares([...planPartIds.map((part) => draft[part]), spend], salary);
  const gold = goldShareOf(
    draft.grow,
    wallet.approved
      ? wallet.appliedGoldAllocation
      : early && signed
        ? (signed.goldAllocation ?? 0)
        : wallet.goldAllocation,
  );
  const expected = wallet.expectedSalary ?? scenarios[story].salary;
  const payday = paydayDateLabel(language);
  const due = wallet.bigPayments.filter((payment) => payment.due < demoDates.recap);
  const bills = allocateBigPayments(wallet.bigPayments, draft.bills);
  const title = wallet.approved
    ? "December plan approved"
    : held
      ? "Plan on hold"
      : "Payday preview";
  useEffect(() => {
    document.getElementById("app-content")?.scrollTo(0, 0);
  }, [demoNow]);

  const approve = () => {
    const app = useAppStore.getState();
    const done = early ? app.preapprovePlan() : app.approvePlan();
    setConfirm(false);
    if (!done)
      setNotice({
        day: demoNow,
        text: "The plan was not approved. Review the cash balance and limits.",
      });
    else void navigate({ to: "/app/payday/done" });
  };
  return (
    <Screen title={title} back="/app/payday">
      {early && (
        <p className="fs-muted">
          <strong>{t("Preview")}</strong> · {t("nothing moves until payday")}
        </p>
      )}
      {queued && <p>{t("Approved · runs {date}", { date: payday })}</p>}
      {held && (
        <p className="fs-block">
          {salary < expected ? (
            <>
              {t("Your salary was lower by")} <AmountText value={expected - salary} />.
            </>
          ) : (
            t("Your plan needs another review.")
          )}{" "}
          {t("Your rent and school-fee allocations stay protected.")}
        </p>
      )}
      <PaydayRing
        title={early ? "Expected salary" : "Salary"}
        salary={salary}
        values={[...planPartIds.map((part) => draft[part]), spend]}
      />
      <Group>
        {planPartIds.map((part, index) => (
          <ListRow
            key={part}
            title={planPartNames[part]}
            subtitle={
              (part === "grow" || part === "safety") && wallet.skippedParts?.[part] ? (
                <span className="fs-skip-chip">{t("Skipped · Dec")}</span>
              ) : part === "grow" && gold > 0 ? (
                <GrowBreakdown grow={draft.grow} gold={gold} />
              ) : undefined
            }
            trailing={<PlanPartAmount amount={draft[part]} share={shares[index] ?? 0} roll />}
            after={
              part === "bills" && (
                <BillsBreakdown payments={wallet.bigPayments} amount={draft.bills} day={demoNow} />
              )
            }
          />
        ))}
        <ListRow
          title="Spend"
          trailing={<PlanPartAmount amount={spend} share={shares.at(-1) ?? 0} roll />}
        />
      </Group>
      {early && (
        <Group title="What changed since November">
          {due.map((payment) => (
            <ListRow
              key={payment.id}
              title={
                payment.kind === "rent"
                  ? "Rent pot"
                  : payment.kind === "school"
                    ? "School fees pot"
                    : payment.name
              }
              subtitle={t(payment.kind === "rent" ? "Cheque on {date}" : "Due {date}", {
                date: gregorianDate(payment.due, language, { year: undefined }),
              })}
              trailing={<AmountText value={bills.funding[payment.id] ?? 0} signed />}
            />
          ))}
          <ListRow
            title={
              draft.grow === initialPlan(story).grow && !gold ? "Grow unchanged" : "Grow changed"
            }
            trailing={<AmountText value={draft.grow} />}
          />
        </Group>
      )}
      {!wallet.approved && (
        <PlanFees grow={draft.grow} gold={gold} send={draft.family} fxMargin={0} />
      )}
      {queued ? (
        <div className="fs-actions">
          <Action to="/app/home">{t("Done")}</Action>
          <Button
            variant="secondary"
            onClick={() => {
              useAppStore.getState().cancelPreapproval();
              setNotice({ day: demoNow, text: "Pre-approval cancelled" });
            }}
          >
            {t("Cancel plan")}
          </Button>
        </div>
      ) : wallet.approved ? (
        <Action to="/app/payday/done">{t("See approved plan")}</Action>
      ) : (
        <>
          <Action to="/app/payday/proposal" secondary>
            {t("Edit")}
          </Action>
          <HoldToConfirm
            label={
              early
                ? "Approve now · runs when salary lands"
                : held
                  ? "Approve revised plan"
                  : "Approve plan"
            }
            disabled={(early && wallet.paused) || !planWithinLimits(wallet, draft, salary)}
            onConfirm={() => setConfirm(true)}
          />
          {early && (
            <p className="fs-muted">
              {t(
                "You approve today. Nothing moves until your salary arrives. You can cancel before then.",
              )}
            </p>
          )}
        </>
      )}
      <p className="fs-muted" role="status">
        {notice?.day === demoNow && t(notice.text)}
      </p>
      {confirm && <FaceDialog onCancel={() => setConfirm(false)} onConfirm={approve} />}
    </Screen>
  );
}
