import { useCopy, useLanguage } from "@/i18n/language";
import { useEffect, useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { Cardholder } from "@phosphor-icons/react/dist/csr/Cardholder";
import { Check } from "@phosphor-icons/react/dist/csr/Check";
import { Eye } from "@phosphor-icons/react/dist/csr/Eye";
import { Snowflake } from "@phosphor-icons/react/dist/csr/Snowflake";
import { Gauge } from "@phosphor-icons/react/dist/csr/Gauge";
import { Wallet } from "@phosphor-icons/react/dist/csr/Wallet";
import { FaceDialog } from "@/components/layouts/app-device";
import {
  AmountText,
  Button,
  Chip,
  Group,
  IconButton,
  ListRow,
  Monogram,
  Sheet,
  Skeleton,
  SuccessCheck,
  SwipeToConfirm,
  Switch,
} from "@/components/ui/app-kit";
import { banks, currencyRates, profiles, type Recipient, type Transaction } from "@/data/app-demo";
import { aaniTransaction, seedAani } from "@/data/aani";
import { defaultCardStyle } from "@/data/card-style";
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
import { PaymentCard } from "./payment-card";
import { AmountSlider } from "./amount-slider";
import { AaniTransfers } from "./aani-entry";
import { aaniActivity } from "@/state/aani";

const categories = [
  "Groceries",
  "Dining",
  "Transport",
  "Shopping",
  "Utilities",
  "Entertainment",
  "Housing",
  "Other",
] as const;
const filters = ["All", "In", "Out", "Card", "Transfers"] as const;
export function Payments() {
  const t = useCopy();
  const wallet = useWallet();
  return (
    <Screen title="Payments">
      <CardPanel compact />
      <div className="fs-actions">
        <Action to="/app/payments/send">{t("Send")}</Action>
        <Action to="/app/payments/add" secondary>
          {t("Add money")}
        </Action>
      </div>
      <Group title="Activity">
        <ListRow title="Transfers" subtitle="Track a transfer" to="/app/payments/tracking" />
        <ListRow title="Transactions" to="/app/payments/transactions" />
        <ListRow title="Card settings" to="/app/payments/card" />
        {wallet.history
          .filter((item) => item.kind !== "Pots")
          .slice(0, 4)
          .map((transaction) => (
            <TransactionRow key={transaction.id} transaction={transaction} />
          ))}
      </Group>
    </Screen>
  );
}
export function CardScreen() {
  return (
    <Screen title="Card" back="/app/payments">
      <CardPanel />
    </Screen>
  );
}

function CardPanel({ compact = false }: { compact?: boolean }) {
  const t = useCopy();
  const { card } = useWallet();
  const story = useAppStore((state) => state.story);
  const profile = profiles[story];
  const [dialog, setDialog] = useState<"limit" | "wallet" | "order" | null>(null);
  const [auth, setAuth] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [raw, setRaw] = useState(String(card.limit / 100));
  const [notice, setNotice] = useState("");
  const write = (value: Partial<typeof card>) =>
    useAppStore.getState().updateWallet({ card: { ...card, ...value } });
  const fullNumber = `9099 4161 2656 ${profile.card}`;
  const flip = () => (flipped ? setFlipped(false) : setAuth(true));
  return (
    <>
      <PaymentCard
        appearance={card.style ?? defaultCardStyle(story)}
        lastFour={profile.card}
        frozen={card.frozen}
        flipped={flipped}
        onFlip={flip}
      />
      {compact && (
        <div className="fs-card-shortcuts" role="group" aria-label={t("Card controls")}>
          <button
            type="button"
            aria-pressed={card.frozen}
            onClick={() => write({ frozen: !card.frozen })}
          >
            <span>
              <Snowflake aria-hidden="true" />
            </span>
            {t(card.frozen ? "Unfreeze" : "Freeze")}
          </button>
          <button type="button" onClick={flip}>
            <span>
              <Eye aria-hidden="true" />
            </span>
            {t("Details")}
          </button>
          <button
            type="button"
            onClick={() => {
              setRaw(String(card.limit / 100));
              setDialog("limit");
            }}
          >
            <span>
              <Gauge aria-hidden="true" />
            </span>
            {t("Limits")}
          </button>
          <button type="button" onClick={() => setDialog("wallet")}>
            <span>
              <Wallet aria-hidden="true" />
            </span>
            {t("Wallet")}
          </button>
        </div>
      )}
      {auth && (
        <FaceDialog
          onCancel={() => setAuth(false)}
          onConfirm={() => {
            setFlipped(true);
            setAuth(false);
          }}
        />
      )}
      {flipped && (
        <div className="fs-actions">
          <CopyValue value={fullNumber.replaceAll(" ", "")} label="Copy card number" />
          <CopyValue value="648" label="Copy CVC" />
        </div>
      )}
      {card.frozen && (
        <p className="fs-inline-status" role="status">
          <Snowflake size={20} /> {t("Card frozen. Card payments are paused.")}
        </p>
      )}
      {!compact && (
        <Group title="Card controls">
          <ListRow
            title="Card style"
            subtitle={card.style ?? defaultCardStyle(story)}
            to="/app/payments/card-style"
          />
          <ListRow
            title="Freeze card"
            trailing={
              <Switch
                aria-label="Freeze card"
                checked={card.frozen}
                onCheckedChange={(frozen) => write({ frozen })}
              />
            }
          />
          <ListRow
            title="Online payments"
            trailing={
              <Switch
                aria-label="Online payments"
                checked={card.online}
                onCheckedChange={(online) => write({ online })}
              />
            }
          />
          <ListRow
            title="Contactless"
            trailing={
              <Switch
                aria-label="Contactless"
                checked={card.contactless}
                onCheckedChange={(contactless) => write({ contactless })}
              />
            }
          />
          <ListRow
            title="Spending limit"
            trailing={<AmountText value={card.limit} />}
            onClick={() => {
              setRaw(String(card.limit / 100));
              setDialog("limit");
            }}
            arrow
          />
          <ListRow
            title="Add to Apple Wallet"
            subtitle={card.wallet ? "Added" : undefined}
            onClick={() => setDialog("wallet")}
            arrow
          />
          <ListRow
            title="Order physical card"
            subtitle={card.ordered ? "Ordered" : undefined}
            onClick={() => setDialog("order")}
            arrow
          />
        </Group>
      )}
      {notice && (
        <p className="fs-muted" role="status">
          {t(notice)}
        </p>
      )}
      <Sheet
        title={
          dialog === "limit"
            ? "Spending limit"
            : dialog === "wallet"
              ? "Apple Wallet"
              : "Order physical card"
        }
        open={dialog !== null}
        onOpenChange={(open) => {
          if (!open) setDialog(null);
        }}
      >
        {dialog === "limit" ? (
          <>
            <AmountSlider
              label="Daily limit in dirhams"
              value={Math.round(Number(raw)) || 0}
              max={Math.max(10000, Math.round(card.limit / 100))}
              onChange={(amount) => setRaw(String(amount))}
            />
            <Button
              disabled={!raw || Number(raw) < 0}
              onClick={() => {
                write({ limit: Math.round(Number(raw) * 100) });
                setNotice("Spending limit updated");
                setDialog(null);
              }}
            >
              {t("Save limit")}
            </Button>
          </>
        ) : dialog === "wallet" ? (
          <>
            <p className="fs-muted">
              {t("Demo wallet")} · <bdi dir="ltr">•••• {profile.card}</bdi>
            </p>
            <Button
              onClick={() => {
                write({ wallet: true });
                setNotice("Card added to demo wallet");
                setDialog(null);
              }}
            >
              {t("Add card")}
            </Button>
          </>
        ) : (
          <>
            <p>{t(profile.address)}</p>
            <Button
              onClick={() => {
                write({ ordered: true });
                setNotice("Physical card ordered");
                setDialog(null);
              }}
            >
              {t("Confirm address")}
            </Button>
          </>
        )}
      </Sheet>
    </>
  );
}
export function Transactions({ breakdown = false }: { breakdown?: boolean }) {
  const wallet = useWallet();
  const date = useAppStore((state) => state.demoNow);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const categoryTotals = categories
    .map((category) => ({
      category,
      total: wallet.history
        .filter(
          (item) =>
            item.date.startsWith(date.slice(0, 7)) &&
            item.category === category &&
            item.amount < 0 &&
            item.kind === "Card",
        )
        .reduce((sum, item) => sum - item.amount, 0),
    }))
    .sort((a, b) => b.total - a.total);
  const spent = categoryTotals.reduce((sum, item) => sum + item.total, 0);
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
  const colors = [
    "#191919",
    "#525962",
    "#77745e",
    "#8c978d",
    "#9b8b83",
    "#adb0aa",
    "#cfcfcf",
    "#e0e0e0",
  ];
  const summary = categoryTotals
    .filter((item) => item.total)
    .map((item) => `${item.category} ${Math.round((item.total * 100) / spent)}%`);
  return (
    <Screen
      title={breakdown ? "Spending breakdown" : "Transactions"}
      back={breakdown ? "/app/payments/transactions" : "/app/payments"}
    >
      <Group title="December spending">
        <ListRow title={<AmountText value={spent} />} subtitle="Card spending" />
      </Group>
      {summary.length > 0 && (
        <div className="fs-allocation" role="img" aria-label={summary.join(", ")}>
          {categoryTotals.map((item, index) => (
            <span key={item.category} style={{ flex: item.total, background: colors[index] }} />
          ))}
        </div>
      )}
      {breakdown ? (
        <Group>
          {categoryTotals
            .filter((item) => item.total)
            .map((item) => (
              <ListRow
                key={item.category}
                title={item.category}
                leading={<Monogram text={item.category} />}
                trailing={<AmountText value={item.total} />}
              />
            ))}
        </Group>
      ) : (
        <>
          <Group>
            <ListRow title="See breakdown" to="/app/payments/breakdown" />
          </Group>
          <label className="fs-field">
            Search transactions
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Merchant or category"
            />
          </label>
          <div className="fs-chips" role="group" aria-label="Transaction filters">
            {filters.map((item) => (
              <Chip key={item} selected={filter === item} onClick={() => setFilter(item)}>
                {item}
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
          <ListRow title="Exchange rate · Example" trailing={transaction.rate.toFixed(4)} />
        )}
        {transaction.fee !== undefined && (
          <ListRow title="Fee" trailing={<AmountText value={transaction.fee} />} />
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
        {notice}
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
              Category
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                {[...new Set([transaction.category, ...categories])].map((item) => (
                  <option key={item}>{item}</option>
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
              What happened?
              <textarea value={note} onChange={(event) => setNote(event.target.value)} />
            </label>
            <Button
              disabled={!note.trim()}
              onClick={() => {
                change({ note: `Reported: ${note.trim()}` });
                setNotice("Report saved in the demo");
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
          <p className="fs-muted">From {bank}</p>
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
              leading={<RecipientFlag currency={item.currency} />}
              trailing={item.last ? <AmountText value={item.last} /> : null}
              onClick={() => choose(item)}
              arrow
            />
          ))}
        </Group>
        <Button onClick={() => setNewRecipient(true)}>{t("New recipient")}</Button>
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
        <AmountText value={transferFee} />
      </DetailLine>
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
          {transfer.scheduled && !transfer.arrived ? "Scheduled" : "Sent"} <Check size={18} />
        </li>
        <li>Converted {(!transfer.scheduled || transfer.arrived) && <Check size={18} />}</li>
        <li>
          {transfer.arrived ? (
            <>
              Paid out <Check size={18} />
            </>
          ) : (
            "Paid out · Pending"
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
        <DetailLine label="Exchange rate · Example">{transfer.rate.toFixed(4)}</DetailLine>
        <DetailLine label="Fee">
          <AmountText value={transfer.fee} />
        </DetailLine>
        {transfer.monthly && <DetailLine label="Repeats">Monthly</DetailLine>}
      </dl>
      <Action to="/app/payments" secondary>
        Done
      </Action>
    </Screen>
  );
}
