import { useId, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { AmountText, Button, ListRow, NavBar, Sheet } from "@/components/ui/app-kit";
import { dateLabel } from "@/lib/app-money";
import type { Transaction } from "@/data/app-demo";
import { useAppStore } from "@/state/store";
import { TransactionLogo } from "./brand-logo";

export function Screen({
  title,
  back,
  inbox,
  children,
  actions,
}: {
  title: string;
  back?: string;
  inbox?: boolean;
  children?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <main className="fs-page">
      <NavBar title={title} {...(back ? { back } : {})} {...(inbox ? { inbox } : {})}>
        {actions}
      </NavBar>
      {children}
    </main>
  );
}
export function Action({
  to,
  children,
  secondary = false,
}: {
  to: string;
  children: ReactNode;
  secondary?: boolean;
}) {
  return (
    <Button asChild variant={secondary ? "secondary" : "primary"}>
      <Link to={to}>{children}</Link>
    </Button>
  );
}
export function DetailLine({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="fs-detail-line">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
export function Empty({ text, action, to }: { text: string; action?: string; to?: string }) {
  return (
    <div className="fs-empty">
      <p className="fs-muted">{text}</p>
      {action && to && (
        <Action to={to} secondary>
          {action}
        </Action>
      )}
    </div>
  );
}
export function TransactionRow({
  transaction,
  dated = true,
}: {
  transaction: Transaction;
  dated?: boolean;
}) {
  const date = useAppStore((state) => state.date);
  return (
    <ListRow
      title={transaction.title}
      subtitle={[
        transaction.category,
        dated ? dateLabel(transaction.date, date) : transaction.time,
        transaction.pending ? "Pending" : "",
      ]
        .filter(Boolean)
        .join(" · ")}
      leading={<TransactionLogo transaction={transaction} />}
      trailing={<AmountText value={transaction.amount} signed />}
      to={`/app/payments/transaction/${transaction.id}`}
      arrow={false}
    />
  );
}
export function NumberField({
  label,
  value,
  setValue,
  min = 0,
  step = "0.01",
  error,
}: {
  label: string;
  value: string;
  setValue: (value: string) => void;
  min?: number;
  step?: string;
  error?: string | undefined;
}) {
  const id = useId();
  return (
    <label className="fs-field" htmlFor={id}>
      {label}
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min={min}
        step={step}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? id + "-error" : undefined}
      />
      {error && (
        <span className="fs-error" id={id + "-error"}>
          {error}
        </span>
      )}
    </label>
  );
}
export function Keypad({ value, onValue }: { value: string; onValue: (value: string) => void }) {
  return (
    <div className="fs-keypad" aria-label="Amount keypad">
      {["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "⌫"].map((key) => (
        <button
          key={key}
          type="button"
          aria-label={key === "⌫" ? "Delete digit" : key === "." ? "Decimal point" : key}
          onClick={() => {
            if (key === "⌫") onValue(value.slice(0, -1));
            else if (value.length < 12 && !(key === "." && value.includes(".")))
              onValue(value + key);
          }}
        >
          {key}
        </button>
      ))}
    </div>
  );
}
export function Info({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Sheet
      title={title}
      trigger={
        <button type="button" className="fs-icon-button fs-info" aria-label={title}>
          i
        </button>
      }
    >
      {children}
    </Sheet>
  );
}
export function CopyValue({ value, label }: { value: string; label: string }) {
  const [notice, setNotice] = useState("");
  return (
    <>
      <Button
        type="button"
        variant="text"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setNotice("Copied");
          } catch {
            setNotice("Copy unavailable. Select the value to copy it.");
          }
        }}
      >
        {label}
      </Button>
      <span role="status" className="fs-muted">
        {notice}
      </span>
    </>
  );
}
