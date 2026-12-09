import { useState } from "react";
import { Eye } from "@phosphor-icons/react/dist/csr/Eye";
import { Snowflake } from "@phosphor-icons/react/dist/csr/Snowflake";
import { Gauge } from "@phosphor-icons/react/dist/csr/Gauge";
import { Wallet } from "@phosphor-icons/react/dist/csr/Wallet";
import { FaceDialog } from "@/components/layouts/app-device";
import { AmountText, Button, Group, ListRow, Sheet, Switch } from "@/components/ui/app-kit";
import { profiles } from "@/data/app-demo";
import { defaultCardStyle } from "@/data/card-style";
import { useCopy } from "@/i18n/language";
import { useAppStore, useWallet } from "@/state/store";
import { Action, CopyValue, Screen, TransactionRow } from "./shared";
import { PaymentCard } from "./payment-card";
import { AmountSlider } from "./amount-slider";
import { MonthlyCardSpending } from "./monthly-card-spending";
import { RecentTransfers } from "./recent-transfers";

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
      <RecentTransfers />
      <MonthlyCardSpending />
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
              {t("Wallet preview")} · <bdi dir="ltr">•••• {profile.card}</bdi>
            </p>
            <Button
              onClick={() => {
                write({ wallet: true });
                setNotice("Card added to the wallet preview");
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
