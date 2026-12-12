import { DotsThree } from "@phosphor-icons/react/dist/csr/DotsThree";
import { useState } from "react";
import {
  AmountText,
  Button,
  Group,
  IconButton,
  ListRow,
  NotificationCopy,
  Sheet,
} from "@/components/ui/app-kit";
import { planPartIds, planPartNames, type PlanPartId } from "@/data/app-demo";
import { scenarios } from "@/data/scenarios";
import { useCopy } from "@/i18n/language";
import { januaryDraft, skippableParts, skippedGrowOutcome } from "@/state/plan-skip";
import { planRemainder, useAppStore, useWallet } from "@/state/store";
import { Screen } from "./shared";
import { PlanPartAmount } from "./percent-display";
import { salaryShares } from "@/lib/format/percent";

export function PlanPartOptions({
  part,
  label = planPartNames[part],
  amount,
}: {
  part: PlanPartId;
  label?: string;
  amount: number;
}) {
  const t = useCopy();
  const wallet = useWallet();
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const allowed = part === "grow" || part === "safety";
  const skipped = allowed ? wallet.skippedParts?.[part] : undefined;
  const title = allowed
    ? t(skipped ? "Restore {part} in December?" : "Skip {part} in December?", { part: t(label) })
    : t("Options for {part}", { part: t(label) });
  const lower =
    part === "grow" ? skippedGrowOutcome(amount, wallet.managed?.risk ?? "Cautious") : 0;
  return (
    <span className="fs-part-control" data-part={part}>
      <Sheet
        title={title}
        open={open}
        onOpenChange={(next) => {
          setFailed(false);
          setOpen(next);
        }}
        trigger={
          <IconButton label={t("Options for {part}", { part: t(label) })}>
            <DotsThree size={22} weight="bold" aria-hidden="true" />
          </IconButton>
        }
      >
        {!allowed ? (
          <p>
            {t(
              part === "bills"
                ? "Big payments can't be skipped. Change the amount instead."
                : "Family can't be skipped. Change the amount instead.",
            )}
          </p>
        ) : skipped ? (
          <p>
            <NotificationCopy message="{amount} goes back to your plan." amount={skipped} />
          </p>
        ) : amount > 0 ? (
          <>
            <p>
              <strong>
                <NotificationCopy message="{amount} more to spend this month" amount={amount} />
              </strong>
            </p>
            <p className="fs-muted">
              {t("Your savings plan pauses once, then continues in January")}
            </p>
            {part === "grow" && (
              <p className="fs-muted">
                <NotificationCopy
                  message="A bad year leaves this five-year estimate about {amount} lower."
                  amount={lower}
                />
              </p>
            )}
          </>
        ) : (
          <p>{t("There is nothing to skip in this part.")}</p>
        )}
        {failed && (
          <p role="alert" className="fs-error">
            {t("Review the plan amounts before changing this part.")}
          </p>
        )}
        <div className="fs-actions">
          {allowed && (skipped || amount > 0) ? (
            <>
              <Button
                onClick={() => {
                  const { restorePart, skipPart } = useAppStore.getState();
                  if (skipped ? restorePart(part) : skipPart(part)) setOpen(false);
                  else setFailed(true);
                }}
              >
                {t(skipped ? "Restore December" : "Skip December")}
              </Button>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                {t("Keep it")}
              </Button>
            </>
          ) : (
            <Button onClick={() => setOpen(false)}>{t("Done")}</Button>
          )}
        </div>
      </Sheet>
    </span>
  );
}

export function JanuaryPreview() {
  const t = useCopy();
  const story = useAppStore((state) => state.story);
  const wallet = useWallet();
  const draft = januaryDraft(wallet);
  const spend = planRemainder(story, { ...wallet, receivedSalary: scenarios[story].salary, draft });
  const shares = salaryShares(
    [...planPartIds.map((part) => draft[part]), spend],
    scenarios[story].salary,
  );
  const restored = skippableParts.filter((part) => wallet.skippedParts?.[part]);
  return (
    <Screen title="January plan preview" back="/app/payday">
      <p className="fs-muted">{t("Preview only. You still approve before anything moves.")}</p>
      <Group>
        {planPartIds.map((part, index) => (
          <ListRow
            key={part}
            title={planPartNames[part]}
            trailing={<PlanPartAmount amount={draft[part]} share={shares[index] ?? 0} />}
          />
        ))}
        <ListRow
          title="Spend"
          trailing={<PlanPartAmount amount={spend} share={shares.at(-1) ?? 0} />}
        />
      </Group>
      <Group title="What changed">
        {restored.length ? (
          restored.map((part) => (
            <ListRow
              key={part}
              title={t("{part} resumes in January", { part: t(planPartNames[part]) })}
              trailing={<AmountText value={draft[part]} />}
            />
          ))
        ) : (
          <ListRow title="No parts were skipped in December." />
        )}
      </Group>
    </Screen>
  );
}
