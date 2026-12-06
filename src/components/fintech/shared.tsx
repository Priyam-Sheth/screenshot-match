import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { AmountText, Button, ListRow, NavBar, Sheet } from "@/components/ui/app-kit";
import { dateLabel } from "@/lib/app-money";
import type { Transaction } from "@/data/app-demo";
import { useAppStore } from "@/state/store";
import { TransactionLogo } from "./brand-logo";
import { haptic } from "@/lib/haptics";

export function Screen({
  title,
  titleLayout,
  back,
  inbox,
  children,
  actions,
}: {
  title: ReactNode;
  titleLayout?: string;
  back?: string;
  inbox?: boolean;
  children?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <main className="fs-page">
      <NavBar
        title={title}
        {...(titleLayout ? { titleLayout } : {})}
        {...(back ? { back } : {})}
        {...(inbox ? { inbox } : {})}
      >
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
  const [actions, setActions] = useState(false);
  const date = useAppStore((state) => state.date);
  const path = `/app/payments/transaction/${transaction.id}`;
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
      to={path}
      {...(transaction.kind === "Card"
        ? {
            swipe: () => setActions((visible) => !visible),
            after: actions && (
              <div className="fs-swipe-actions">
                <Action to={`${path}?action=split`} secondary>
                  Split
                </Action>
                <Action to={`${path}?action=category`} secondary>
                  Category
                </Action>
              </div>
            ),
          }
        : {})}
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
export function Keypad({
  value,
  onValue,
  over = false,
}: {
  value: string;
  onValue: (value: string) => void;
  over?: boolean;
}) {
  const current = useRef(value);
  const delay = useRef<ReturnType<typeof setTimeout> | null>(null);
  const repeat = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    current.current = value;
  }, [value]);
  useEffect(() => {
    if (over) haptic("error");
  }, [over]);
  const stop = () => {
    if (delay.current !== null) clearTimeout(delay.current);
    if (repeat.current !== null) clearInterval(repeat.current);
  };
  useEffect(() => stop, []);
  const tap = (key: string) => {
    const raw = current.current;
    if (key !== "⌫" && (raw.length >= 12 || (key === "." && raw.includes(".")))) return;
    const next = key === "⌫" ? raw.slice(0, -1) : raw + key;
    current.current = next;
    haptic("tick");
    onValue(next);
  };
  return (
    <div className="fs-keypad" aria-label="Amount keypad" data-over={over}>
      {["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "⌫"].map((key) => (
        <button
          key={key}
          type="button"
          aria-label={key === "⌫" ? "Delete digit" : key === "." ? "Decimal point" : key}
          onClick={() => tap(key)}
          onPointerDown={(event) => {
            if (key !== "⌫") return;
            event.currentTarget.setPointerCapture?.(event.pointerId);
            delay.current = setTimeout(() => {
              tap(key);
              repeat.current = setInterval(() => tap(key), 90);
            }, 380);
          }}
          onPointerUp={stop}
          onPointerCancel={stop}
          onLostPointerCapture={stop}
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
