import { useCopy, useLanguage } from "@/i18n/language";
import { useEffect, useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { Cardholder } from "@phosphor-icons/react/dist/csr/Cardholder";
import { Check } from "@phosphor-icons/react/dist/csr/Check";
import { FaceDialog } from "@/components/layouts/app-device";
import {
  AmountText,
  Button,
  Chip,
  Group,
  IconButton,
  ListRow,
  Sheet,
  Skeleton,
  SuccessCheck,
  SwipeToConfirm,
  Switch,
} from "@/components/ui/app-kit";
import { banks, currencyRates, profiles, type Recipient, type Transaction } from "@/data/app-demo";
import { aaniTransaction, seedAani } from "@/data/aani";
import { appMoney, dateLabel } from "@/lib/app-money";
import { gregorianDate, transferDates, uaeTime } from "@/lib/uae-dates";
import { transferFee, useAppStore, useWallet, type Transfer } from "@/state/store";
import {
  Action,
  CopyValue,
  DetailLine,
  Empty,
  Keypad,
  NumberField,
  RecipientFlag,
  Screen,
  TransactionRow,
} from "./shared";
import { DocumentPreview } from "./document-preview";
import { BrandLogo, TransactionLogo } from "./brand-logo";
import { AaniTransfers } from "./aani-entry";
import { aaniActivity } from "@/state/aani";
import { RecipientAvatar } from "@/components/foundation/recipient-flag";
import { FeeAmount } from "./percent-display";
import { quotedFxMargin } from "@/lib/format/percent";

function fxMargin(amount: number, currency: Recipient["currency"], rate: number) {
  return quotedFxMargin(amount, rate, currencyRates[currency]);
}
import { monthlyCardSpending, spendingCategories } from "@/lib/monthly-card-spending";
import { SpendingChart } from "./monthly-card-spending";
import { RecentTransfers } from "./recent-transfers";

const filters = ["All", "In", "Out", "Card", "Transfers"] as const;
export function Transactions({ breakdown = false }: { breakdown?: boolean }) {
  const t = useCopy();
  const wallet = useWallet();
  const date = useAppStore((state) => state.demoNow);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const spending = monthlyCardSpending(wallet.history, date);
  const matches = wallet.history.filter(
    (item) =>
      item.kind !== "Pots" &&
      (filter === "All" ||
        (filter === "In"
          ? item.amount > 0
          : filter === "Out"
            ? item.amount < 0
            : item.kind === filter)) &&
      (item.title + item.category).toLowerCase().includes(query.trim().toLowerCase()),
  );
  const groups = new Map<string, Transaction[]>();
  [...matches]
    .sort((a, b) => b.date.localeCompare(a.date))
    .forEach((item) => {
      const group = groups.get(item.date);
      if (group) group.push(item);
      else groups.set(item.date, [item]);
    });
  return (
    <Screen
      title={breakdown ? "Spending breakdown" : "Transactions"}
      back={breakdown ? "/app/payments/transactions" : "/app/payments"}
    >
      <Group title="This month’s spending">
        <ListRow title="Card spending" trailing={<AmountText value={spending.total} />} />
      </Group>
      <SpendingChart {...spending} />
      {breakdown ? (
        <Group>
          {spending.rows.map((item) => (
            <ListRow
              key={item.category}
              title={item.category}
              trailing={<AmountText value={item.amount} />}
            />
          ))}
        </Group>
      ) : (
        <>
          <Group>
            <ListRow title="See breakdown" to="/app/payments/breakdown" />
          </Group>
          <label className="fs-field">
            {t("Search transactions")}
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("Merchant or category")}
            />
          </label>
          <div className="fs-chips" role="group" aria-label={t("Transaction filters")}>
            {filters.map((item) => (
              <Chip key={item} selected={filter === item} onClick={() => setFilter(item)}>
                {item === "In" ? "Money in" : item === "Out" ? "Money out" : item}
              </Chip>
            ))}
          </div>
          {[...groups].map(([day, items]) => (
            <section key={day} className="fs-transaction-group">
              <h2 className="fs-day-head">
                <span>{dateLabel(day, date)}</span>
                <AmountText value={items.reduce((sum, item) => sum + item.amount, 0)} signed />
              </h2>
              <ul className="fs-list">
                {items.map((item) => (
                  <TransactionRow key={item.id} transaction={item} dated={false} />
                ))}
              </ul>
            </section>
          ))}
          {!groups.size && <Empty text="No matching transactions." />}
        </>
      )}
    </Screen>
  );
}
export function TransactionDetail({ id }: { id: string }) {
  const t = useCopy();
  const wallet = useWallet();
  const story = useAppStore((state) => state.story);
  const date = useAppStore((state) => state.demoNow);
  const seeded = seedAani.find((item) => item.id === id && item.status !== "pending");
  const transaction =
    wallet.history.find((item) => item.id === id) ?? (seeded ? aaniTransaction(seeded) : undefined);
  const intent = useLocation({
    select: (location) => new URLSearchParams(location.searchStr).get("action"),
  });
  const [sheet, setSheet] = useState<"category" | "report" | "receipt" | null>(
    intent === "category" ? intent : null,
  );
  const [category, setCategory] = useState<string>(transaction?.category ?? "Other");
  const [note, setNote] = useState("");
  const [notice, setNotice] = useState("");
  const change = (patch: Partial<Transaction>) =>
    useAppStore.getState().updateWallet({
      history: wallet.history.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    });
  if (!transaction)
    return (
      <Screen title="Transaction unavailable" back="/app/payments/transactions">
        <Empty text="Open another transaction." />
      </Screen>
    );
  return (
    <Screen title={transaction.title} back="/app/payments/transactions">
      <TransactionLogo transaction={transaction} />
      <p className="fs-price-title">
        <AmountText value={transaction.amount} signed />
      </p>
      <p className="fs-muted">
        {dateLabel(transaction.date, date)} · {transaction.time}
      </p>
      <Group>
        <ListRow title="Status" trailing={transaction.pending ? "Pending" : "Completed"} />
        <ListRow
          title="Category"
          trailing={transaction.category}
          onClick={() => {
            setCategory(transaction.category);
            setSheet("category");
          }}
          arrow
        />
        <ListRow title="Bank descriptor" subtitle={transaction.descriptor} />
        {transaction.paymentPot && (
          <ListRow
            title="Payment pot"
            subtitle={wallet.bigPayments.find(({ id }) => id === transaction.paymentPot)?.name}
            to={`/app/payday/big-payments/${transaction.paymentPot}`}
          />
        )}
        {transaction.kind === "Card" && (
          <ListRow title="Card used" trailing={`•••• ${profiles[story].card}`} />
        )}
        {transaction.rate && (
          <ListRow title="Exchange rate" trailing={transaction.rate.toFixed(4)} />
        )}
        {transaction.fee !== undefined && (
          <ListRow
            title="Fee"
            trailing={
              <FeeAmount
                amount={transaction.fee}
                base={
                  transaction.amount < 0
                    ? Math.max(0, -transaction.amount - transaction.fee)
                    : transaction.amount + transaction.fee
                }
              />
            }
          />
        )}
        {transaction.note && <ListRow title="Note" subtitle={transaction.note} />}
      </Group>
      <Group title="Actions">
        {transaction.kind === "Card" &&
          transaction.amount < 0 &&
          (aaniActivity(wallet).some((item) => item.source === transaction.id) ? (
            <ListRow title="Aani requests sent" to="/app/payments/tracking" />
          ) : (
            <ListRow
              title="Split · Aani"
              to={`/app/payments/aani?mode=split&transaction=${transaction.id}`}
            />
          ))}
        <ListRow title="Report a problem" onClick={() => setSheet("report")} arrow />
        <ListRow title="Download receipt" onClick={() => setSheet("receipt")} arrow />
      </Group>
      <p className="fs-muted" role="status">
        {t(notice)}
      </p>
      <Sheet
        title={
          sheet === "category"
            ? "Category"
            : sheet === "report"
              ? "Report a problem"
              : "Receipt preview"
        }
        open={sheet !== null}
        onOpenChange={(open) => {
          if (!open) setSheet(null);
        }}
      >
        {sheet === "category" ? (
          <>
            <label className="fs-field">
              {t("Category")}
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                {[...new Set([transaction.category, ...spendingCategories])].map((item) => (
                  <option key={item} value={item}>
                    {t(item)}
                  </option>
                ))}
              </select>
            </label>
            <Button
              onClick={() => {
                change({ category });
                setNotice("Category saved");
                setSheet(null);
              }}
            >
              Save category
            </Button>
          </>
        ) : sheet === "report" ? (
          <>
            <label className="fs-field">
              {t("What happened?")}
              <textarea value={note} onChange={(event) => setNote(event.target.value)} />
            </label>
            <Button
              disabled={!note.trim()}
              onClick={() => {
                change({ note: `Reported: ${note.trim()}` });
                setNotice("Report saved");
                setSheet(null);
              }}
            >
              Save report
            </Button>
          </>
        ) : (
          <DocumentPreview
            title="Transaction receipt"
            filename={`receipt-${transaction.date}.pdf`}
            lines={[
              transaction.title,
              `Amount ${appMoney(transaction.amount, "AED", true).visible}`,
              `Date ${transaction.date}`,
              `Status ${transaction.pending ? "Pending" : "Completed"}`,
              transaction.descriptor,
            ]}
          />
        )}
      </Sheet>
    </Screen>
  );
}
export function AddMoney() {
  const t = useCopy();
  const location = useLocation({ select: (value) => value.searchStr });
  const proposed = new URLSearchParams(location).get("returnTo");
  const returnTo = proposed?.startsWith("/app/invest/order/") ? proposed : "/app/home";
  const [bank, setBank] = useState("");
  const [raw, setRaw] = useState("");
  const [stage, setStage] = useState<"bank" | "consent" | "working" | "done">("bank");
  const [face, setFace] = useState(false);
  const amount = Math.round(Number(raw) * 100);
  const story = useAppStore((state) => state.story);
  return (
    <Screen
      title={
        stage === "done"
          ? "Money added"
          : stage === "consent"
            ? "Confirm account access"
            : "Add money"
      }
      back="/app/payments"
    >
      {stage === "bank" && (
        <Group title="Choose a bank">
          {banks.map((name) => (
            <ListRow
              key={name}
              title={name}
              leading={<BrandLogo brand={name} fallback={name === "Emirates NBD" ? "EN" : name} />}
              onClick={() => {
                setBank(name);
                setStage("consent");
              }}
              arrow
            />
          ))}
        </Group>
      )}
      {stage === "consent" && (
        <>
          <Group>
            <ListRow title={bank} subtitle={profiles[story].name} leading={<Cardholder />} />
          </Group>
          <NumberField label="Amount in dirhams" value={raw} setValue={setRaw} min={0.01} />
          <dl className="fs-block">
            <DetailLine label="Connection">AlTareq Open Finance</DetailLine>
            <DetailLine label="Shared">Account name, balance and transfer amount</DetailLine>
          </dl>
          <Button
            disabled={!Number.isSafeInteger(amount) || amount <= 0}
            onClick={() => setFace(true)}
          >
            Approve deposit
          </Button>
        </>
      )}
      {stage === "working" && <Skeleton label="Adding money" />}
      {stage === "done" && (
        <>
          <p className="fs-price-title">
            <AmountText value={amount} />
          </p>
          <p className="fs-muted">{t("From {bank}", { bank: t(bank) })}</p>
          <Action to={returnTo}>{returnTo === "/app/home" ? "Done" : "Back to order"}</Action>
        </>
      )}
      {face && (
        <FaceDialog
          onCancel={() => setFace(false)}
          onConfirm={() => {
            setFace(false);
            setStage("working");
            const { generation } = useAppStore.getState();
            setTimeout(() => {
              const store = useAppStore.getState();
              if (store.generation !== generation || store.story !== story) return;
              if (store.addCash(amount, bank)) setStage("done");
              else setStage("consent");
            }, 450);
          }}
        />
      )}
    </Screen>
  );
}

export function SendMoney() {
  const t = useCopy();
  const language = useLanguage();
  const wallet = useWallet();
  const date = useAppStore((state) => state.demoNow);
  const [recipient, setRecipient] = useState<Recipient | null>(null);
  const [newRecipient, setNewRecipient] = useState(false);
  const [name, setName] = useState("");
  const [country, setCountry] = useState<Recipient["currency"]>("INR");
  const [raw, setRaw] = useState("");
  const [receiverRaw, setReceiverRaw] = useState<string | null>(null);
  const [quote, setQuote] = useState({ seconds: 30, revision: 0 });
  const [stage, setStage] = useState<"recipients" | "amount" | "review" | "done">("recipients");
  const [result, setResult] = useState<Transfer | null>(null);
  const [monthly, setMonthly] = useState(false);
  const [scheduled, setScheduled] = useState(false);
  const [face, setFace] = useState(false);
  const [failure, setFailure] = useState("");
  useEffect(() => {
    if (stage !== "amount") return;
    const timer = setInterval(
      () =>
        setQuote((previous) =>
          previous.seconds > 1
            ? { ...previous, seconds: previous.seconds - 1 }
            : { seconds: 30, revision: previous.revision + 1 },
        ),
      1000,
    );
    return () => clearInterval(timer);
  }, [stage]);
  const rate = (recipient ? currencyRates[recipient.currency] : 1) + (quote.revision % 3) * 0.0087;
  const amount =
    receiverRaw === null
      ? Math.round(Number(raw) * 100)
      : Math.round((Number(receiverRaw) * 100) / rate);
  const received = receiverRaw ?? (raw ? ((amount * rate) / 100).toFixed(2) : "");
  const send = receiverRaw === null ? raw : (amount / 100).toFixed(2);
  const canSend =
    Number.isSafeInteger(amount) && amount >= 1000 && amount + transferFee <= wallet.cash;
  const calendar = transferDates(date, scheduled);
  const arrivalLabel = (arrival: string) =>
    t("Expected {date}, by {time}", {
      date: gregorianDate(arrival, language, { weekday: "short" }),
      time: uaeTime(18, 0, language),
    });
  function choose(value: Recipient) {
    setRecipient(value);
    setQuote({ seconds: 30, revision: 0 });
    setStage("amount");
    setReceiverRaw(null);
    setRaw("");
    setNewRecipient(false);
  }
  if (stage === "done" && result)
    return (
      <Screen title={result.scheduled ? "Transfer scheduled" : "Sent"} back="/app/payments">
        <SuccessCheck />
        <p className="fs-price-title">
          <AmountText value={result.amount} roll />
        </p>
        <p>{arrivalLabel(result.arrivalDate ?? calendar.arrival)}</p>
        <Action to={`/app/payments/tracking/${result.id}`}>{t("Done")}</Action>
      </Screen>
    );
  if (stage === "recipients")
    return (
      <Screen title="Family transfers" back="/app/payments/send">
        <Group title="Recipients">
          {wallet.recipients.map((item) => (
            <ListRow
              key={item.id}
              title={item.name}
              subtitle={item.city}
              leading={<RecipientAvatar name={item.name} currency={item.currency} />}
              trailing={item.last ? <AmountText value={item.last} /> : null}
              onClick={() => choose(item)}
              arrow
            />
          ))}
        </Group>
        <Button onClick={() => setNewRecipient(true)}>{t("New recipient")}</Button>
        <RecentTransfers />
        <Sheet title="New recipient" open={newRecipient} onOpenChange={setNewRecipient}>
          <label className="fs-field">
            {t("Full name")}
            <input value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <label className="fs-field">
            {t("Country")}
            <select
              value={country}
              onChange={(event) => setCountry(event.target.value as Recipient["currency"])}
            >
              <option value="INR">{t("India")}</option>
              <option value="PKR">{t("Pakistan")}</option>
            </select>
          </label>
          <Button
            disabled={!name.trim()}
            onClick={() => {
              const item: Recipient = {
                id: crypto.randomUUID(),
                name: name.trim(),
                relationship: "Recipient",
                city: country === "INR" ? "India" : "Pakistan",
                currency: country,
                last: 0,
              };
              useAppStore.getState().updateWallet({ recipients: [...wallet.recipients, item] });
              choose(item);
              setName("");
            }}
          >
            {t("Save recipient")}
          </Button>
        </Sheet>
      </Screen>
    );
  if (!recipient) return <Screen title="Choose a recipient" back="/app/payments/send" />;
  const breakdown = (
    <dl className="fs-block">
      <DetailLine label="Exchange rate · Example">
        <bdi dir="ltr">
          <AmountText value={100} /> = {rate.toFixed(4)} {recipient.currency}
        </bdi>
      </DetailLine>
      <DetailLine label="Fee">
        <FeeAmount amount={transferFee} base={amount} />
      </DetailLine>
      <DetailLine label="FX margin · Example">
        <FeeAmount amount={fxMargin(amount, recipient.currency, rate)} base={amount} />
      </DetailLine>
      {stage === "review" && (
        <DetailLine label="Total charged">
          <strong>
            <AmountText value={amount + transferFee} />
          </strong>
        </DetailLine>
      )}
      <DetailLine label="Arrives">{arrivalLabel(calendar.arrival)}</DetailLine>
    </dl>
  );
  if (stage === "review")
    return (
      <Screen title="Review transfer" back="/app/payments/send">
        <Group>
          <ListRow
            title={recipient.name}
            subtitle={recipient.city}
            leading={<RecipientFlag currency={recipient.currency} />}
          />
        </Group>
        <dl>
          <DetailLine label="You send">
            <AmountText value={amount} />
          </DetailLine>
          <DetailLine label="They receive">
            <AmountText currency={recipient.currency} value={Math.round(amount * rate)} />
          </DetailLine>
        </dl>
        {breakdown}
        {failure && (
          <p className="fs-error" role="alert">
            {t(failure)}
          </p>
        )}
        <SwipeToConfirm
          label="Swipe to confirm"
          disabled={!canSend}
          onConfirm={() => setFace(true)}
        />
        <Button variant="text" onClick={() => setStage("amount")}>
          {t("Edit amount")}
        </Button>
        {face && (
          <FaceDialog
            onCancel={() => setFace(false)}
            onConfirm={() => {
              const transfer = useAppStore
                .getState()
                .send(recipient, amount, rate, monthly, scheduled);
              setFace(false);
              if (transfer) {
                setResult(transfer);
                setStage("done");
              } else setFailure("Transfer not sent. Check available cash and the amount.");
            }}
          />
        )}
      </Screen>
    );
  return (
    <Screen title="Family transfers" back="/app/payments/send">
      <Group>
        <ListRow
          title={recipient.name}
          subtitle={recipient.city}
          leading={<RecipientFlag currency={recipient.currency} />}
          onClick={() => setStage("recipients")}
          arrow
        />
      </Group>
      <NumberField
        label="You send in dirhams"
        value={send}
        setValue={(next) => {
          setRaw(next);
          setReceiverRaw(null);
        }}
      />
      <NumberField
        label={t("They receive ({currency})", { currency: recipient.currency })}
        value={received}
        setValue={setReceiverRaw}
      />
      <Keypad
        value={send}
        onValue={(next) => {
          setRaw(next);
          setReceiverRaw(null);
        }}
        over={amount + transferFee > wallet.cash}
      />
      <p className="fs-muted">
        {t("Rate guaranteed for {time}", { time: `0:${String(quote.seconds).padStart(2, "0")}` })}
      </p>
      {breakdown}
      <label className="fs-control-switch">
        {t("Repeat monthly")}
        <Switch checked={monthly} onCheckedChange={setMonthly} />
      </label>
      <label className="fs-control-switch">
        {t("Schedule for the next working day")}
        <Switch checked={scheduled} onCheckedChange={setScheduled} />
      </label>
      {amount > 0 && amount < 1000 && (
        <p className="fs-error">
          {t("The minimum transfer is")} <AmountText value={1000} />.
        </p>
      )}
      {amount + transferFee > wallet.cash && (
        <>
          <p className="fs-error">
            {t("Not enough cash. You have")} <AmountText value={wallet.cash} /> {t("available.")}
          </p>
          <Action to="/app/payments/add" secondary>
            {t("Add money")}
          </Action>
        </>
      )}
      <Button disabled={!canSend} onClick={() => setStage("review")}>
        {t("Review")}
      </Button>
    </Screen>
  );
}
export function Tracking({ id }: { id?: string }) {
  const t = useCopy();
  const language = useLanguage();
  const wallet = useWallet();
  const transfer = id ? wallet.transfers.find((item) => item.id === id) : undefined;
  if (!transfer)
    return (
      <Screen title="Transfers" back="/app/payments">
        <AaniTransfers />
        <Action to="/app/payments/aani?mode=request" secondary>
          Request money
        </Action>
        <Group>
          {wallet.transfers.map((item) => (
            <ListRow
              key={item.id}
              title={item.recipient.name}
              subtitle={item.arrived ? "Paid out" : item.scheduled ? "Scheduled" : "In transit"}
              trailing={<AmountText value={item.amount} />}
              to={`/app/payments/tracking/${item.id}`}
            />
          ))}
        </Group>
      </Screen>
    );
  return (
    <Screen title="Transfer tracking" back="/app/payments/tracking">
      <Group>
        <ListRow
          title={transfer.recipient.name}
          subtitle={transfer.recipient.city}
          leading={<RecipientFlag currency={transfer.recipient.currency} />}
        />
      </Group>
      <p className="fs-price-title">
        <AmountText value={transfer.received} currency={transfer.recipient.currency} />
      </p>
      <ol className="fs-timeline">
        <li>
          {t(transfer.scheduled && !transfer.arrived ? "Scheduled" : "Sent")} <Check size={18} />
        </li>
        <li>
          {t("Converted")} {(!transfer.scheduled || transfer.arrived) && <Check size={18} />}
        </li>
        <li>
          {transfer.arrived ? (
            <>
              {t("Paid out")} <Check size={18} />
            </>
          ) : (
            t("Paid out · Pending")
          )}
        </li>
      </ol>
      <dl className="fs-block">
        {!transfer.arrived && transfer.arrivalDate && (
          <DetailLine label="Arrives">
            {t("Expected {date}, by {time}", {
              date: gregorianDate(transfer.arrivalDate, language, { weekday: "short" }),
              time: uaeTime(18, 0, language),
            })}
          </DetailLine>
        )}
        <DetailLine label="Exchange rate">{transfer.rate.toFixed(4)}</DetailLine>
        <DetailLine label="Fee">
          <FeeAmount amount={transfer.fee} base={transfer.amount} />
        </DetailLine>
        <DetailLine label="FX margin · Example">
          <FeeAmount
            amount={fxMargin(transfer.amount, transfer.recipient.currency, transfer.rate)}
            base={transfer.amount}
          />
        </DetailLine>
        {transfer.monthly && <DetailLine label="Repeats">Monthly</DetailLine>}
      </dl>
      <Action to="/app/payments" secondary>
        Done
      </Action>
    </Screen>
  );
}
