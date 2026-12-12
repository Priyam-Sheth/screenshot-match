import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { AirplaneTilt } from "@phosphor-icons/react/dist/csr/AirplaneTilt";
import { CalendarCheck } from "@phosphor-icons/react/dist/csr/CalendarCheck";
import { Car } from "@phosphor-icons/react/dist/csr/Car";
import { Gift } from "@phosphor-icons/react/dist/csr/Gift";
import { GraduationCap } from "@phosphor-icons/react/dist/csr/GraduationCap";
import { House } from "@phosphor-icons/react/dist/csr/House";
import {
  AmountText,
  Button,
  Group,
  ListRow,
  SegmentedControl,
  Sheet,
  Stepper,
} from "@/components/ui/app-kit";
import { FaceDialog } from "@/components/layouts/app-device";
import { useCopy, useLanguage } from "@/i18n/language";
import { percentOf, rateText } from "@/lib/format/percent";
import {
  nextBigPaymentDate,
  paydaysBefore,
  paymentKinds,
  requiredFunding,
  type BigPayment,
  type ClearedPayment,
  type PaymentKind,
} from "@/lib/big-payments";
import { gregorianDate, shiftDay } from "@/lib/uae-dates";
import { planRemainder, useAppStore, useWallet } from "@/state/store";
import { Action, DetailLine, Keypad, NumberField, Screen, TransactionRow } from "./shared";
import { PaymentStatus } from "./big-payment-status";

const icons = {
  rent: House,
  school: GraduationCap,
  eid: Gift,
  flight: AirplaneTilt,
  car: Car,
  other: CalendarCheck,
};
const indexPath = "/app/payday/big-payments";

export function BigPayments() {
  const { bigPayments } = useWallet();
  const day = useAppStore((state) => state.demoNow);
  return (
    <Screen title="Big payments" back="/app/payday">
      <Group>
        {bigPayments.map((payment) => {
          const Icon = icons[payment.kind];
          return (
            <ListRow
              key={payment.id}
              title={payment.name}
              leading={<Icon className={payment.kind === "eid" ? "fs-eid-icon" : undefined} />}
              subtitle={<PaymentStatus payment={payment} day={day} />}
              trailing={<AmountText value={payment.balance} />}
              to={`${indexPath}/${payment.id}`}
            />
          );
        })}
      </Group>
      <Action to={`${indexPath}/add`}>Add a big payment</Action>
    </Screen>
  );
}

export function BigPaymentDetail({ id }: { id: string }) {
  const t = useCopy();
  const language = useLanguage();
  const wallet = useWallet();
  const day = useAppStore((state) => state.demoNow);
  const payment = wallet.bigPayments.find((entry) => entry.id === id);
  const [dialog, setDialog] = useState<"move" | "pause" | "cheque" | null>(null);
  const [detail, setDetail] = useState<(ClearedPayment & { status: string }) | null>(null);
  const [fromCash, setFromCash] = useState(true);
  const [raw, setRaw] = useState("");
  const [confirm, setConfirm] = useState<"move" | "pause" | null>(null);
  const [notice, setNotice] = useState("");
  if (!payment) return <Screen title="Payment unavailable" back={indexPath} />;
  const Icon = icons[payment.kind];
  const days = Math.max(0, Math.round((Date.parse(payment.due) - Date.parse(day)) / 86_400_000));
  const next = {
    day: payment.due,
    amount: payment.amount,
    status: days ? t("in {days} days", { days }) : t("Due"),
  };
  const nodes = [
    ...payment.cleared
      .slice(-1)
      .map((entry) => ({ ...entry, status: t("Cleared"), kind: "cleared" })),
    { ...next, ...(payment.cheque ? { cheque: payment.cheque } : {}), kind: "next" },
    {
      day: nextBigPaymentDate(payment.due, payment.perYear),
      amount: payment.amount,
      status: t("Later"),
      kind: "later",
    },
  ];
  const moveAmount = Math.round(Number(raw) * 100);
  const validMove =
    Number.isSafeInteger(moveAmount) &&
    moveAmount > 0 &&
    moveAmount <= (fromCash ? wallet.cash : payment.balance);
  function apply() {
    if (!payment) return;
    const app = useAppStore.getState();
    const result =
      confirm === "move"
        ? app.moveBigPayment(id, moveAmount, fromCash)
        : app.saveBigPayment({ ...payment, paused: !payment.paused });
    setConfirm(null);
    if (result) {
      setDialog(null);
      setNotice(
        confirm === "move"
          ? "Money moved"
          : payment.paused
            ? "Payments resumed"
            : "Payments paused",
      );
    } else setNotice("Review the available amount and try again.");
  }
  return (
    <Screen title={payment.name} back={indexPath}>
      <p className="fs-price-title fs-big-payment-amount">
        <Icon
          size={28}
          className={payment.kind === "eid" ? "fs-eid-icon" : undefined}
          aria-hidden="true"
        />
        <AmountText value={payment.balance} roll />
      </p>
      <PaymentStatus payment={payment} day={day} />
      <p className="fs-muted">
        <bdi dir="ltr">{rateText(percentOf(payment.balance, payment.amount))}</bdi>{" "}
        {t("of your payment target")}
      </p>
      <ol className="fs-payment-timeline" aria-label={t("Payment timeline")}>
        {nodes.map((node) => (
          <li key={node.day}>
            <button
              type="button"
              className="fs-payment-node"
              data-kind={node.kind}
              onClick={() => {
                setDetail(node);
                setDialog("cheque");
              }}
            >
              <span className="fs-payment-node-dot" aria-hidden="true" />
              <time dateTime={node.day}>
                {gregorianDate(node.day, language, { year: undefined })}
              </time>
              <small>{node.status}</small>
            </button>
          </li>
        ))}
      </ol>
      <p>
        {payment.monthly > 0 ? (
          <>
            <AmountText value={payment.monthly} /> {t("from every payday")} ·{" "}
            {t("{count} paydays per payment", {
              count: Math.ceil(payment.amount / payment.monthly),
            })}
          </>
        ) : (
          t("No additional funding scheduled")
        )}
      </p>
      <dl>
        <DetailLine label="Amount per payment">
          <AmountText value={payment.amount} />
        </DetailLine>
        <DetailLine label="Annual amount">
          <AmountText value={payment.amount * payment.perYear} />
        </DetailLine>
        {payment.id === "school-fees" && (
          <DetailLine label="Each child per term">
            <AmountText value={payment.amount / 2} />
          </DetailLine>
        )}
      </dl>
      <div className="fs-actions fs-big-payment-actions">
        <Button asChild variant="secondary">
          <Link to="/app/payday/big-payments/add" search={{ edit: id }}>
            {t("Edit")}
          </Link>
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            setRaw("");
            setDialog("move");
          }}
        >
          {t("Move money")}
        </Button>
        <Button variant="secondary" onClick={() => setDialog("pause")}>
          {t(payment.paused ? "Resume" : "Pause")}
        </Button>
      </div>
      <p role="status" className="fs-muted">
        {t(notice)}
      </p>
      <Group title="History">
        {wallet.history
          .filter((entry) => entry.paymentPot === id)
          .slice(0, 5)
          .map((entry) => (
            <TransactionRow key={entry.id} transaction={entry} />
          ))}
      </Group>
      <Sheet
        title={
          dialog === "move"
            ? "Move money"
            : dialog === "pause"
              ? payment.paused
                ? "Resume payments"
                : "Pause payments"
              : "Payment details"
        }
        open={dialog !== null}
        onOpenChange={(open) => {
          if (!open) setDialog(null);
        }}
      >
        {dialog === "move" ? (
          <>
            <SegmentedControl
              label="Direction"
              options={["From cash", "To cash"]}
              value={fromCash ? "From cash" : "To cash"}
              onChange={(value) => setFromCash(value === "From cash")}
            />
            <NumberField label="Amount in dirhams" value={raw} setValue={setRaw} />
            <Button disabled={!validMove} onClick={() => setConfirm("move")}>
              {t("Approve move")}
            </Button>
          </>
        ) : dialog === "pause" ? (
          <>
            <p>
              {t(payment.paused ? "Each payday will set aside" : "Each payday will leave in cash")}{" "}
              <AmountText value={payment.monthly} />.
            </p>
            <Button onClick={() => setConfirm("pause")}>
              {t(payment.paused ? "Resume payments" : "Pause payments")}
            </Button>
          </>
        ) : (
          detail && (
            <>
              <dl>
                {detail.cheque && (
                  <DetailLine label="Cheque number">
                    <bdi dir="ltr">{detail.cheque}</bdi>
                  </DetailLine>
                )}
                <DetailLine label="Recipient">{payment.payee || payment.name}</DetailLine>
                <DetailLine label="Amount">
                  <AmountText value={detail.amount} />
                </DetailLine>
                <DetailLine label="Date">{gregorianDate(detail.day, language)}</DetailLine>
              </dl>
            </>
          )
        )}
      </Sheet>
      {confirm && <FaceDialog onCancel={() => setConfirm(null)} onConfirm={apply} />}
    </Screen>
  );
}

const types = Object.keys(paymentKinds) as PaymentKind[];
const eidDay = "2027-03-01";

export function AddBigPayment({ editId, preset }: { editId?: string; preset?: PaymentKind }) {
  const t = useCopy();
  const language = useLanguage();
  const navigate = useNavigate();
  const wallet = useWallet();
  const { story, demoNow } = useAppStore();
  const existing = wallet.bigPayments.find((payment) => payment.id === editId);
  const [step, setStep] = useState(existing || preset ? 1 : 0);
  const [kind, setKind] = useState<PaymentKind>(existing?.kind ?? preset ?? "rent");
  const [amount, setAmount] = useState(existing ? String(existing.amount / 100) : "");
  const [perYear, setPerYear] = useState(existing?.perYear ?? 1);
  const [due, setDue] = useState(existing?.due ?? (preset === "eid" ? eidDay : ""));
  const [payee, setPayee] = useState(existing?.payee ?? "");
  const [name, setName] = useState(existing?.name ?? "");
  const [cheque, setCheque] = useState(existing?.cheque ?? "");
  const [face, setFace] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    const title = document.querySelector<HTMLElement>("#app-content .fs-page h1");
    title?.focus({ preventScroll: true });
    title?.closest(".fs-scroll")?.scrollTo(0, 0);
  }, [step]);
  const value = Math.round(Number(amount) * 100);
  const future = Number.isFinite(Date.parse(due)) && due > demoNow;
  const paydays = future ? paydaysBefore(demoNow, due) : 0;
  const monthly = requiredFunding(value, existing?.balance ?? 0, paydays);
  const canFund = paydays > 0 && monthly <= planRemainder(story, wallet) + (existing?.monthly ?? 0);
  const valid =
    Number.isSafeInteger(value) &&
    value > 0 &&
    future &&
    (kind !== "rent" || Boolean(payee.trim())) &&
    (kind !== "other" || Boolean(name.trim()));
  const heading =
    step === 0
      ? "Add a big payment"
      : step === 1
        ? paymentKinds[kind]
        : step === 2
          ? "What to set aside"
          : "Review big payment";
  const confirm = () => {
    setFace(false);
    if (!valid || !canFund) return;
    const id = existing?.id ?? crypto.randomUUID();
    const stored = useAppStore.getState().saveBigPayment({
      id,
      kind,
      name: kind === "other" ? name.trim() : paymentKinds[kind],
      amount: value,
      perYear,
      due,
      monthly,
      balance: existing?.balance ?? 0,
      payee: payee.trim(),
      cheque: cheque.trim(),
      paused: existing?.paused ?? false,
      cleared: existing?.cleared ?? [],
    });
    if (stored)
      void navigate({
        to: "/app/payday/big-payments/$payment",
        params: { payment: id },
        replace: true,
      });
    else setError(true);
  };
  return (
    <Screen title={heading} back={indexPath}>
      {step === 0 && (
        <Group>
          {types.map((type) => {
            const Icon = icons[type];
            return (
              <ListRow
                key={type}
                title={paymentKinds[type]}
                leading={<Icon className={type === "eid" ? "fs-eid-icon" : undefined} />}
                arrow
                onClick={() => {
                  setKind(type);
                  setDue(type === "eid" ? eidDay : "");
                  setPerYear(type === "rent" ? 4 : type === "school" ? 3 : 1);
                  setStep(1);
                }}
              />
            );
          })}
        </Group>
      )}
      {step === 1 && (
        <>
          {kind === "eid" && (
            <div>
              <p>{t("Eid al-Fitr · expected 9–10 Mar 2027")}</p>
              <p className="fs-muted">{t("For gifts, family visits and the holiday.")}</p>
            </div>
          )}
          {kind === "other" && (
            <label className="fs-field">
              {t("Payment name")}
              <input value={name} onChange={(event) => setName(event.target.value)} />
            </label>
          )}
          <NumberField label="Amount per payment in dirhams" value={amount} setValue={setAmount} />
          <Keypad value={amount} onValue={setAmount} />
          <Stepper
            label={kind === "school" ? "Terms per year" : "Payments per year"}
            value={perYear}
            min={1}
            max={12}
            step={1}
            onChange={setPerYear}
          />
          <Button type="button" variant="secondary" onClick={() => setDateOpen(true)}>
            {t("Next due date")}
            {due ? ` · ${gregorianDate(due, language)}` : ""}
          </Button>
          <Sheet title="Next due date" open={dateOpen} onOpenChange={setDateOpen}>
            <label className="fs-field">
              {t("Date")}
              <input
                type="date"
                min={shiftDay(demoNow, 1)}
                value={due}
                onChange={(event) => setDue(event.target.value)}
                required
              />
            </label>
            <Button type="button" onClick={() => setDateOpen(false)} disabled={!future}>
              {t("Done")}
            </Button>
          </Sheet>
          {kind === "rent" && (
            <>
              <label className="fs-field">
                {t("Recipient")}
                <input value={payee} onChange={(event) => setPayee(event.target.value)} required />
              </label>
              <label className="fs-field">
                {t("Cheque number (optional)")}
                <input
                  dir="ltr"
                  value={cheque}
                  onChange={(event) => setCheque(event.target.value)}
                />
              </label>
            </>
          )}
          <Button disabled={!valid} onClick={() => setStep(2)}>
            {t("Continue")}
          </Button>
        </>
      )}
      {step === 2 && (
        <>
          <p>
            <AmountText value={monthly} /> {t("from each payday covers it by")}{" "}
            {gregorianDate(due, language)}.
          </p>
          {!canFund && (
            <p className="fs-muted">
              {paydays
                ? t("{count} paydays left. You would need", { count: paydays })
                : t("No payday before this date. You would need")}{" "}
              <AmountText value={monthly} /> {t("a month.")}
            </p>
          )}
          {!canFund ? (
            <Button onClick={() => setStep(1)}>{t("Change the amount or date")}</Button>
          ) : (
            <Button onClick={() => setStep(3)}>{t("Review")}</Button>
          )}
        </>
      )}
      {step === 3 && (
        <>
          <dl>
            <DetailLine label="Payment">{kind === "other" ? name : paymentKinds[kind]}</DetailLine>
            <DetailLine label="Amount per payment">
              <AmountText value={value} />
            </DetailLine>
            <DetailLine label="Next due date">{gregorianDate(due, language)}</DetailLine>
            <DetailLine label="From each payday">
              <AmountText value={monthly} />
            </DetailLine>
          </dl>
          <p className="fs-muted">{t("Nothing has moved.")}</p>
          <Button onClick={() => setFace(true)}>
            {t(existing ? "Save payment" : "Create pot")}
          </Button>
          {error && (
            <p role="alert" className="fs-error">
              {t("Review the available amount and try again.")}
            </p>
          )}
        </>
      )}
      {step > (existing || preset ? 1 : 0) && (
        <Button variant="text" onClick={() => setStep(step - 1)}>
          {t("Back")}
        </Button>
      )}
      {face && <FaceDialog onCancel={() => setFace(false)} onConfirm={confirm} />}
    </Screen>
  );
}
