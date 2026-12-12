import { useCopy, useLanguage } from "@/i18n/language";
import { lazy, Suspense, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Check } from "@phosphor-icons/react/dist/csr/Check";
import { useReducedMotion } from "framer-motion";
import * as motion from "framer-motion/m";
import { FaceDialog } from "@/components/layouts/app-device";
import { PaydayChart } from "@/components/foundation/payday-chart";
import {
  AmountText,
  Button,
  Group,
  HoldToConfirm,
  ListRow,
  Sheet,
  Stepper,
  SuccessCheck,
  Switch,
} from "@/components/ui/app-kit";
import {
  currencyRates,
  initialPlan,
  planPartIds,
  planPartNames,
  planPartTones,
  planPartWhy,
  type PlanPartId,
} from "@/data/app-demo";
import { exampleFeeRates, scenarios } from "@/data/scenarios";
import {
  planCost,
  planRemainder,
  salaryFor,
  transferFee,
  useAppStore,
  useWallet,
} from "@/state/store";
import { Action, DetailLine, DualDate, IllustrativeNote, RecipientFlag, Screen } from "./shared";
import { AmountSlider } from "./amount-slider";
import { gregorianDate, hijriDate } from "@/lib/uae-dates";
import { PaymentStatus } from "./big-payment-status";
import { allocateBigPayments, type BigPayment } from "@/lib/big-payments";
import { demoDates } from "@/data/demo-month";
import { fitPlanToSalary, paydayFees } from "@/state/payday-plan";
import { januaryStarts } from "@/state/plan-skip";
import { goldShareOf } from "@/lib/gold";
import { daysUntilPayday, paydayDateLabel } from "@/lib/payday-status";
import { PlanPartOptions } from "./plan-skip";
import { FeeAmount, PlanPartAmount } from "./percent-display";
import { quotedFxMargin, rateText, salaryShares } from "@/lib/format/percent";

const ringLabels = [...planPartIds.map((part) => planPartNames[part]), "Spend"];
const MoneyPlanWhy = lazy(() => import("./money-profile-why"));
const paidDates = ["2026-11-28", "2026-10-28", "2026-09-28"] as const;

export function PaydayRing({
  title,
  salary,
  values,
  inverse = false,
}: {
  title: string;
  salary: number;
  values: number[];
  inverse?: boolean;
}) {
  const t = useCopy();
  const reduced = useAppStore((state) => state.reduceMotion);
  const systemReduced = useReducedMotion();
  const hidden = useAppStore((state) => state.hiddenAmounts);
  const shares = salaryShares(values, salary);
  const description = hidden
    ? t("Payday plan. Amounts hidden.")
    : ringLabels
        .map((name, index) => {
          return `${t(name)} ${rateText(shares[index] ?? 0)}`;
        })
        .join(", ");
  return (
    <motion.div
      className="fs-payday-ring"
      {...(!reduced && !systemReduced ? { layoutId: "allocation" } : {})}
    >
      <PaydayChart values={values} salary={salary} inverse={inverse} description={description}>
        <small>{t(title)}</small>
        <strong>
          <AmountText value={salary} />
        </strong>
      </PaydayChart>
    </motion.div>
  );
}
export function Payday() {
  const t = useCopy();
  const language = useLanguage();
  const wallet = useWallet();
  const story = useAppStore((state) => state.story);
  const demoNow = useAppStore((state) => state.demoNow);
  const signed = useAppStore((state) => state.preapprovals[state.story]);
  const salary = salaryFor(story, wallet);
  const amounts = [...planPartIds.map((part) => wallet.draft[part]), planRemainder(story, wallet)];
  const shares = salaryShares(amounts, salary);
  const days = daysUntilPayday(demoNow);
  const queued = demoNow < demoDates.payday && Boolean(signed);
  const title = wallet.approved
    ? "December plan approved"
    : wallet.planHeld
      ? "Plan on hold"
      : queued
        ? t("Approved · runs {date}", { date: paydayDateLabel(language) })
        : demoNow < demoDates.payday
          ? t(days === 1 ? "Preview · payday in 1 day" : "Preview · payday in {days} days", {
              days,
            })
          : "Salary landed · review your plan";
  return (
    <Screen title="Payday" className="fs-payday-tab">
      <PaydayRing title="Salary" salary={salary} values={amounts} />
      <Group>
        {ringLabels.map((label, index) => (
          <ListRow
            key={label}
            title={label}
            trailing={<PlanPartAmount amount={amounts[index] ?? 0} share={shares[index] ?? 0} />}
          />
        ))}
      </Group>
      <Group title="December">
        <ListRow
          title={title}
          subtitle={gregorianDate(demoDates.payday, language)}
          trailing={<AmountText value={salary} />}
          to={wallet.approved || queued ? "/app/payday/done" : "/app/payday/preview"}
        />
        <ListRow title="Your money profile" to="/app/profile/money-profile" />
      </Group>
      {!wallet.approved && (
        <Action to={queued ? "/app/payday/done" : "/app/payday/preview"}>{t("Review plan")}</Action>
      )}
      {demoNow >= januaryStarts && (
        <Group title="January">
          <ListRow title="January plan preview" to="/app/payday/january" />
        </Group>
      )}
      <Group>
        <ListRow title="Big payments" to="/app/payday/big-payments" />
      </Group>
      <Group title="History">
        {demoNow >= demoDates.recap && <ListRow title="January in review" to="/app/payday/recap" />}
        {paidDates.map((date, index) => (
          <ListRow
            key={date}
            title={<DualDate day={date} />}
            trailing={<AmountText value={scenarios[story].salary} />}
            to={`/app/payday/history/${index}`}
          />
        ))}
      </Group>
      <Group title="Limits">
        <ListRow title="Set your limits" to="/app/payday/limits" />
      </Group>
    </Screen>
  );
}
export function PlanFees({
  grow,
  gold = 0,
  send,
  fxMargin,
}: {
  grow: number;
  gold?: number;
  send: number;
  fxMargin?: number;
}) {
  const fees = paydayFees(grow - gold, gold, send > 0);
  return (
    <>
      <dl className="fs-block">
        <DetailLine label="Plan fee">
          <FeeAmount amount={fees.plan} base={0} />
        </DetailLine>
        {send > 0 && (
          <DetailLine label="Transfer fee">
            <FeeAmount amount={fees.transfer} base={send} />
          </DetailLine>
        )}
        {send > 0 && fxMargin !== undefined && (
          <DetailLine label="FX margin · Example">
            <FeeAmount amount={fxMargin} base={send} />
          </DetailLine>
        )}
        {gold > 0 && (
          <>
            <DetailLine label="Gold spread">
              <FeeAmount amount={fees.spread} base={gold} />
            </DetailLine>
            <DetailLine label="Gold storage">
              <FeeAmount amount={0} base={gold} />
            </DetailLine>
          </>
        )}
        <DetailLine label="Total charged on payday">
          <strong>
            <FeeAmount amount={fees.charged} base={0} />
          </strong>
        </DetailLine>
      </dl>
      {grow > gold && (
        <dl className="fs-block">
          <DetailLine label="Fund cost · yearly, not charged today">
            <FeeAmount
              amount={fees.annualFund}
              base={grow - gold}
              annualRate={exampleFeeRates.annualFund * 100}
            />
          </DetailLine>
        </dl>
      )}
      <IllustrativeNote message="Rates and fees are illustrative." />
    </>
  );
}

export function BillsBreakdown({
  payments,
  amount,
  day,
  editable = false,
}: {
  payments: BigPayment[];
  amount: number;
  day: string;
  editable?: boolean;
}) {
  const t = useCopy();
  const allocation = allocateBigPayments(payments, amount);
  return (
    <details className="fs-disclosure fs-bills-disclosure">
      <summary>{t("See what Bills covers")}</summary>
      <Group>
        {payments.map((item) => (
          <ListRow
            key={item.id}
            title={item.name}
            subtitle={<PaymentStatus payment={item} day={day} />}
            trailing={<AmountText value={allocation.funding[item.id] ?? 0} />}
            to={`/app/payday/big-payments/${item.id}`}
            after={
              editable && <PlanPartOptions part="bills" label={item.name} amount={item.monthly} />
            }
          />
        ))}
        <ListRow
          title="Everyday bills"
          subtitle={allocation.remaining > 0 ? "Set aside on payday" : "No amount set aside"}
          trailing={<AmountText value={allocation.remaining} />}
        />
      </Group>
    </details>
  );
}
export function GrowBreakdown({ grow, gold }: { grow: number; gold: number }) {
  const t = useCopy();
  return (
    <>
      <AmountText value={grow - gold} /> {t("portfolio")} · <AmountText value={gold} /> {t("gold")}
    </>
  );
}
export function Proposal({
  view = "proposal",
}: {
  view?: "proposal" | "review" | "trial" | "done";
}) {
  const t = useCopy();
  const story = useAppStore((state) => state.story);
  const wallet = useWallet();
  const demoNow = useAppStore((state) => state.demoNow);
  const signed = useAppStore((state) => state.preapprovals[state.story]);
  const hasMoneyProfile = useAppStore((state) => Boolean(state.moneyProfiles[state.story]?.saved));
  const salary = salaryFor(story, wallet);
  const draft = wallet.planHeld ? fitPlanToSalary(wallet.draft, salary) : wallet.draft;
  const remainder = planRemainder(story, { ...wallet, draft });
  const send = draft.family;
  const planTransfer = wallet.transfers.find((transfer) => transfer.id === wallet.planTransferId);
  const recipient = planTransfer?.recipient ?? wallet.recipients[0];
  const [edit, setEdit] = useState<PlanPartId | null>(null);
  const [face, setFace] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const values = [...planPartIds.map((id) => draft[id]), remainder];
  const shares = salaryShares(values, salary);
  const limit = draft.grow > wallet.limits.adviserAbove;
  const early = demoNow < demoDates.payday;
  const goldAllocation = wallet.approved
    ? (wallet.appliedGoldAllocation ?? 0)
    : early && signed
      ? (signed.goldAllocation ?? 0)
      : (wallet.goldAllocation ?? 0);
  const gold = goldShareOf(draft.grow, goldAllocation);
  const insufficient = !early && wallet.cash < planCost(draft, goldAllocation);
  const open = view === "proposal";
  const review = view === "review";
  const trial = view === "trial";
  const approved = wallet.approved;
  const editable = open && !approved && !(early && signed);
  const canSkip = editable && demoNow < januaryStarts;
  const heading = approved ? (
    "December plan approved"
  ) : review ? (
    "Review plan"
  ) : trial ? (
    <>
      {t("30 days with")} <AmountText value={0} />
    </>
  ) : (
    "Your payday plan"
  );
  const target = () => {
    const app = useAppStore.getState();
    if (early ? app.preapprovePlan() : app.approvePlan()) {
      setFace(false);
      void navigate({ to: "/app/payday/done" });
    } else {
      setFace(false);
      setError("The plan was not approved. Review the cash balance and limits.");
    }
  };
  return (
    <Screen title={heading} back={open ? "/app/payday" : "/app/payday/proposal"}>
      {approved && <SuccessCheck />}
      <PaydayRing title={approved ? "Approved" : "Salary"} salary={salary} values={values} />
      <Group>
        {planPartIds.map((pot, index) => {
          const skipped = (pot === "grow" || pot === "safety") && wallet.skippedParts?.[pot];
          return (
            <ListRow
              key={pot}
              title={planPartNames[pot]}
              subtitle={
                skipped ? (
                  <span className="fs-skip-chip">{t("Skipped · Dec")}</span>
                ) : pot === "grow" && gold > 0 ? (
                  <GrowBreakdown grow={draft.grow} gold={gold} />
                ) : pot === "grow" && wallet.managed ? (
                  t("Grow · {risk} portfolio", { risk: t(wallet.managed.risk) })
                ) : pot === "grow" && !draft.grow ? (
                  "Keep as cash"
                ) : (
                  planPartWhy[pot]
                )
              }
              trailing={<PlanPartAmount amount={draft[pot]} share={shares[index] ?? 0} roll />}
              leading={
                <span
                  className="fs-pot-dot"
                  style={{ background: planPartTones[planPartIds.indexOf(pot)] }}
                  aria-hidden="true"
                />
              }
              onClick={editable && !skipped ? () => setEdit(pot) : undefined}
              arrow={Boolean(editable && !skipped)}
              after={
                <>
                  {hasMoneyProfile && (open || review) && (
                    <Suspense fallback={null}>
                      <MoneyPlanWhy part={pot} amount={draft[pot]} />
                    </Suspense>
                  )}
                  {pot === "bills" ? (
                    <BillsBreakdown
                      payments={wallet.bigPayments}
                      amount={draft.bills}
                      day={demoNow}
                      editable={canSkip}
                    />
                  ) : (
                    canSkip && <PlanPartOptions part={pot} amount={draft[pot]} />
                  )}
                </>
              }
            />
          );
        })}
        <ListRow
          title="Spend"
          after={
            hasMoneyProfile && (open || review) ? (
              <Suspense fallback={null}>
                <MoneyPlanWhy part="spend" amount={remainder} />
              </Suspense>
            ) : undefined
          }
          trailing={
            <span aria-live="polite">
              <PlanPartAmount amount={remainder} share={shares.at(-1) ?? 0} roll />
            </span>
          }
        />
      </Group>
      {recipient && send > 0 && !trial && (
        <section className="fs-block">
          <h2 className="fs-section-title">{t("Family transfer")}</h2>
          <dl className="fs-block">
            <DetailLine label="Recipient">
              <span className="fs-recipient-name">
                <RecipientFlag currency={recipient.currency} /> {t(recipient.name)}
              </span>
            </DetailLine>
            <DetailLine label="You send">
              <AmountText value={send} />
            </DetailLine>
            <DetailLine label={`${recipient.relationship} receives`}>
              <AmountText
                value={
                  planTransfer?.received ?? Math.round(send * currencyRates[recipient.currency])
                }
                currency={recipient.currency}
              />
            </DetailLine>
            <DetailLine label="Transfer fee">
              <FeeAmount amount={planTransfer?.fee ?? transferFee} base={send} />
            </DetailLine>
            <DetailLine label="FX margin · Example">
              <FeeAmount
                amount={quotedFxMargin(
                  send,
                  planTransfer?.rate ?? currencyRates[recipient.currency],
                  currencyRates[recipient.currency],
                )}
                base={send}
              />
            </DetailLine>
          </dl>
        </section>
      )}
      {trial && (
        <>
          <p className="fs-muted">{t("Nothing has moved.")}</p>
          <ol className="fs-timeline">
            <li>{t("Payday")}</li>
            <li>{t("Rent")}</li>
            {story === "farah" && <li>{t("School fees")}</li>}
            <li>{t("Mid-month check")}</li>
            <li>{t("Next payday")}</li>
          </ol>
        </>
      )}
      {review && !approved && (
        <>
          <PlanFees grow={draft.grow} gold={gold} send={send} />
          <p className={limit ? "fs-error" : "fs-muted"}>
            {t(limit ? "Above your limits: this goes to your adviser" : "Within your limits")}
          </p>
          {insufficient && (
            <>
              <p className="fs-error">
                {t("Not enough cash. You have")} <AmountText value={wallet.cash} />{" "}
                {t("available.")}
              </p>
              <Action to="/app/payments/add" secondary>
                {t("Add money")}
              </Action>
            </>
          )}
          {error && (
            <p className="fs-error" role="alert">
              {t(error)}
            </p>
          )}
          <HoldToConfirm
            label={
              early
                ? "Approve now · runs when salary lands"
                : wallet.planHeld
                  ? "Approve revised plan"
                  : "Approve plan"
            }
            onConfirm={() => setFace(true)}
            disabled={
              limit ||
              insufficient ||
              remainder < 0 ||
              (send > 0 && !recipient) ||
              (early && Boolean(signed))
            }
          />
          {face && <FaceDialog onCancel={() => setFace(false)} onConfirm={target} />}
        </>
      )}
      {approved ? (
        <div className="fs-actions">
          <Action to="/app/home">{t("Done")}</Action>
          {planTransfer && (
            <Action to={`/app/payments/tracking/${planTransfer.id}`} secondary>
              {t("Track transfer")}
            </Action>
          )}
        </div>
      ) : open ? (
        <div className="fs-actions">
          <Action to="/app/payday/trial" secondary>
            {t("Try with")} <AmountText value={0} />
          </Action>
          <Action to="/app/payday/review">{t("Review")}</Action>
        </div>
      ) : trial || view === "done" ? (
        <Action to="/app/payday/review">{t("Review plan")}</Action>
      ) : null}
      <Sheet
        title={edit ? t("Edit {part}", { part: t(planPartNames[edit]) }) : "Edit part"}
        open={edit !== null}
        onOpenChange={(show) => {
          if (!show) setEdit(null);
        }}
      >
        {edit && (
          <>
            {edit === "grow" ? (
              <AmountSlider
                label={t("Grow in dirhams")}
                value={wallet.draft.grow / 100}
                max={(wallet.draft.grow + remainder) / 100}
                onChange={(amount) =>
                  useAppStore.getState().updatePart("grow", Math.round(amount * 100))
                }
              />
            ) : (
              <Stepper
                label={t("{part} in dirhams", { part: t(planPartNames[edit]) })}
                value={wallet.draft[edit] / 100}
                min={
                  story === "farah" && (edit === "family" || edit === "bills")
                    ? initialPlan(story)[edit] / 100
                    : 0
                }
                max={(wallet.draft[edit] + remainder) / 100}
                step={0.01}
                onChange={(amount) =>
                  useAppStore.getState().updatePart(edit, Math.round(amount * 100))
                }
              />
            )}
            <p>
              {t("Left to spend")} <AmountText value={remainder} roll />
            </p>
            <Button onClick={() => setEdit(null)}>{t("Done")}</Button>
          </>
        )}
      </Sheet>
    </Screen>
  );
}
export function PaydayHistory({ index }: { index: string }) {
  const language = useLanguage();
  const story = useAppStore((state) => state.story);
  const scenario = scenarios[story];
  const parts = initialPlan(story);
  const shares = salaryShares(
    [...planPartIds.map((part) => parts[part]), scenario.leftToSpend],
    scenario.salary,
  );
  const date = paidDates[Number(index)] ?? paidDates[0];
  return (
    <Screen title={gregorianDate(date, language)} back="/app/payday">
      <p className="fs-muted">{hijriDate(date, language)}</p>
      <PaydayRing
        title="Salary"
        salary={scenario.salary}
        values={[...planPartIds.map((part) => parts[part]), scenario.leftToSpend]}
      />
      <Group>
        {planPartIds.map((item, index) => (
          <ListRow
            key={item}
            title={planPartNames[item]}
            trailing={<PlanPartAmount amount={parts[item]} share={shares[index] ?? 0} />}
          />
        ))}
        <ListRow
          title="Spend"
          trailing={<PlanPartAmount amount={scenario.leftToSpend} share={shares.at(-1) ?? 0} />}
        />
      </Group>
    </Screen>
  );
}
export function Limits() {
  const t = useCopy();
  const { limits } = useWallet();
  const [draft, setDraft] = useState(limits);
  const [confirm, setConfirm] = useState(false);
  const [saved, setSaved] = useState(false);
  return (
    <Screen title="What the app can do alone" back="/app/payday">
      <Stepper
        label="Move money between pots in dirhams"
        value={draft.aloneUpTo / 100}
        min={0}
        max={100000}
        step={1}
        onChange={(value) => {
          setSaved(false);
          setDraft({ ...draft, aloneUpTo: value * 100 });
        }}
      />
      <label className="fs-control-switch">
        {t("Always ask before adding to Grow")}
        <Switch
          checked={draft.growAlwaysAsks}
          onCheckedChange={(growAlwaysAsks) => {
            setSaved(false);
            setDraft({ ...draft, growAlwaysAsks });
          }}
        />
      </label>
      <Stepper
        label="Adviser threshold in dirhams"
        value={draft.adviserAbove / 100}
        min={0}
        max={100000}
        step={1}
        onChange={(value) => {
          setSaved(false);
          setDraft({ ...draft, adviserAbove: value * 100 });
        }}
      />
      <p className="fs-muted" role="status">
        {t("Single Grow investments and copilot moves above")}{" "}
        <AmountText value={draft.adviserAbove} /> {t("go to your adviser.")}
      </p>
      <p className="fs-muted">{t("Your adviser (assigned at launch)")}</p>
      <Button onClick={() => setConfirm(true)}>
        {saved ? (
          <>
            <Check /> {t("Limits saved")}
          </>
        ) : (
          t("Save limits")
        )}
      </Button>
      {confirm && (
        <FaceDialog
          onCancel={() => setConfirm(false)}
          onConfirm={() => {
            useAppStore.getState().updateWallet({ limits: draft });
            setConfirm(false);
            setSaved(true);
          }}
        />
      )}
    </Screen>
  );
}
