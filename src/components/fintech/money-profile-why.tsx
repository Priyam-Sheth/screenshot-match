import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { AmountText, Button, Sheet } from "@/components/ui/app-kit";
import { planPartNames, type PlanPartId } from "@/data/app-demo";
import { demoDates } from "@/data/demo-month";
import { useCopy, useLanguage } from "@/i18n/language";
import { recommendPlan, type ProfileStep } from "@/lib/money-profile/rules";
import { gregorianDate } from "@/lib/uae-dates";
import { useAppStore, useWallet } from "@/state/store";
import { MoneyProfileCopy } from "./money-profile-copy";
import "./money-profile.css";

const edits: Record<PlanPartId | "spend", ProfileStep> = {
  bills: "found",
  family: "situation",
  safety: "situation",
  grow: "outcomes",
  spend: "found",
};

export default function MoneyPlanWhy(props: { part: PlanPartId | "spend"; amount: number }) {
  return (
    <MoneyProfileCopy>
      <MoneyPlanReason {...props} />
    </MoneyProfileCopy>
  );
}

function MoneyPlanReason({ part, amount }: { part: PlanPartId | "spend"; amount: number }) {
  const t = useCopy();
  const language = useLanguage();
  const navigate = useNavigate();
  const story = useAppStore((state) => state.story);
  const profile = useAppStore((state) => state.moneyProfiles[state.story]?.saved);
  const signed = useAppStore((state) => state.preapprovals[state.story]);
  const day = useAppStore((state) => state.demoNow);
  const wallet = useWallet();
  const [open, setOpen] = useState(false);
  const [override, setOverride] = useState<string>();
  if (!profile) return null;
  const { facts } = profile;
  const recommendation = recommendPlan(story, profile, wallet.receivedSalary);
  const editable = !(signed && day < demoDates.payday) && !wallet.approved;
  const name = t(part === "spend" ? "Spend" : planPartNames[part]);
  const due = facts.rentDue ?? facts.schoolDue;
  const date = due && gregorianDate(due, language, { weekday: undefined, year: undefined });
  const amountInput = override ?? String(amount / 100);
  const newAmount = Math.round(Number(amountInput) * 100);
  const forecast = recommendPlan(
    story,
    { ...profile, growOverride: newAmount },
    wallet.receivedSalary,
  );
  return (
    <Sheet
      title={t("Why {part}?", { part: name })}
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button variant="text" aria-label={t("Why {part}?", { part: name })}>
          {t("Why?")}
        </Button>
      }
    >
      <p>
        <strong>
          <AmountText value={amount} />
        </strong>
      </p>
      {part === "bills" &&
        (facts.rentNext && date ? (
          <p>
            {t("Next rent cheque")} <AmountText value={facts.rentNext} /> · {date}.{" "}
            {t("Each payday sets aside")} <AmountText value={Math.round(facts.rent / 12)} />{" "}
            {t("for rent, plus usual bills of")} <AmountText value={facts.usualBills} />.
          </p>
        ) : (
          <p>
            {t(
              "The plan protects monthly rent and usual bills, and sets aside money for the school term.",
            )}{" "}
            {facts.schoolNext && date ? (
              <>
                {t("School fees due")} <AmountText value={facts.schoolNext} /> · {date}.
              </>
            ) : null}
          </p>
        ))}
      {part === "family" && (
        <p>
          {t(
            "Your profile records recurring money sent to family. The plan protects it before investing.",
          )}
        </p>
      )}
      {part === "safety" && (
        <p>
          {t(
            recommendation.hasDependants
              ? "We build a cushion to {target} months of costs because others rely on this income."
              : "We keep a cushion for {target} months of costs before investing more.",
            { target: recommendation.target },
          )}
        </p>
      )}
      {part === "spend" && (
        <p>
          {t(
            "This is what’s left of your salary after Bills, Family, Safety and Grow. Fees are shown separately before you approve.",
          )}
        </p>
      )}
      {part === "grow" && (
        <>
          <p>
            {t(
              profile.notYet
                ? "Grow is at zero. Switch it on whenever you’re ready."
                : recommendation.short
                  ? "You need this money soon. We keep it in Safety."
                  : recommendation.belowTarget
                    ? "Your cushion is below target. We suggest starting small and checking again at {target} months."
                    : "Your cushion is at or above target. Your time frame and how you handle a drop guide this choice.",
              { target: recommendation.target },
            )}{" "}
            {!profile.notYet &&
              !recommendation.short &&
              t("Your mix is {mix}.", { mix: t(recommendation.mix) })}{" "}
            {date &&
              recommendation.belowTarget &&
              t("Your next big payment is due {date}.", { date })}
          </p>
          {editable && !recommendation.short && !profile.notYet && (
            <>
              <label className="money-profile-field">
                {t("Choose a Grow amount in dirhams")}
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={amountInput}
                  onChange={(event) => setOverride(event.currentTarget.value)}
                />
              </label>
              {forecast.overBand && (
                <p role="status">
                  {t(
                    "We suggested less to leave more room in your budget. You can keep your amount.",
                  )}
                </p>
              )}
              <Button
                variant="secondary"
                disabled={
                  !amountInput.trim() ||
                  !Number.isSafeInteger(newAmount) ||
                  newAmount < 0 ||
                  forecast.plan.grow !== newAmount
                }
                onClick={() => {
                  useAppStore.getState().saveMoneyProfile({ ...profile, growOverride: newAmount });
                  setOverride(undefined);
                  setOpen(false);
                }}
              >
                {t("Save Grow amount")}
              </Button>
            </>
          )}
          {editable && (
            <Button
              variant="text"
              onClick={() => {
                useAppStore.getState().saveMoneyProfile({ ...profile, notYet: !profile.notYet });
                setOpen(false);
              }}
            >
              {t(profile.notYet ? "Switch Grow on" : "Not yet")}
            </Button>
          )}
        </>
      )}
      <Button
        variant="secondary"
        onClick={() => {
          useAppStore.getState().patchMoneyProfile({ draft: profile });
          setOpen(false);
          void navigate({
            to: "/app/profile/money-profile/$profileStep",
            params: { profileStep: edits[part] },
            search: { edit: true },
          });
        }}
      >
        {t("Edit")}
      </Button>
    </Sheet>
  );
}
