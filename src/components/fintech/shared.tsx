import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { AmountText, Button, IconButton, ListRow, NavBar, Sheet } from "@/components/ui/app-kit";
import { dateLabel } from "@/lib/app-money";
import type { Transaction } from "@/data/app-demo";
import { Tray } from "@phosphor-icons/react/dist/csr/Tray";
import { useAppStore } from "@/state/store";
import { TransactionLogo } from "./brand-logo";
import { haptic } from "@/lib/haptics";
import { translateText, useCopy, useLanguage } from "@/i18n/language";
import { gregorianDate, hijriDate } from "@/lib/uae-dates";

export function DualDate({ day }: { day: string }) {
  const language = useLanguage();
  const hijri = hijriDate(day, language);
  return (
    <span className="fs-date-pair">
      <time dateTime={day}>{gregorianDate(day, language)}</time>
      {hijri && <span className="fs-muted">{hijri}</span>}
    </span>
  );
}
export { RecipientFlag } from "@/components/foundation/recipient-flag";

export function Screen({
  title,
  titleLayout,
  back,
  inbox,
  children,
  actions,
  className,
}: {
  title: ReactNode;
  titleLayout?: string;
  back?: string;
  inbox?: boolean;
  children?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <main className={className ? `fs-page ${className}` : "fs-page"}>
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
  className,
}: {
  to: string;
  children: ReactNode;
  secondary?: boolean;
  className?: string;
}) {
  const t = useCopy();
  return (
    <Button asChild variant={secondary ? "secondary" : "primary"} className={className}>
      <Link to={to}>{translateText(t, children)}</Link>
    </Button>
  );
}
export function DetailLine({ label, children }: { label: ReactNode; children: ReactNode }) {
  const t = useCopy();
  return (
    <div className="fs-detail-line">
      <dt>{translateText(t, label)}</dt>
      <dd>{translateText(t, children)}</dd>
    </div>
  );
}
export function IllustrativeNote({
  message = "Rates and prices are illustrative.",
}: {
  message?: string;
}) {
  const t = useCopy();
  return <p className="fs-muted">{t(message)}</p>;
}
export function Empty({ text, action, to }: { text: string; action?: string; to?: string }) {
  const t = useCopy();
  return (
    <div className="fs-empty">
      <span className="fs-empty-visual" aria-hidden="true">
        <Tray size={26} />
      </span>
      <p className="fs-muted">{t(text)}</p>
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
  const t = useCopy();
  const language = useLanguage();
  const [actions, setActions] = useState(false);
  const date = useAppStore((state) => state.demoNow);
  const path = `/app/payments/transaction/${transaction.id}`;
  return (
    <ListRow
      title={
        transaction.descriptor === "WPS SALARY CREDIT"
          ? t("Salary (WPS) · {employer}", {
              employer: transaction.title.replace(/^Salary(?: \(WPS\))? · /, ""),
            })
          : transaction.title
      }
      subtitle={[
        t(transaction.category),
        dated ? dateLabel(transaction.date, date, language) : transaction.time,
        transaction.pending ? t("Pending") : "",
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
                {transaction.amount < 0 && (
                  <Action
                    to={`/app/payments/aani?mode=split&transaction=${transaction.id}`}
                    secondary
                  >
                    Split · Aani
                  </Action>
                )}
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
  const t = useCopy();
  const id = useId();
  return (
    <label className="fs-field" htmlFor={id}>
      {t(label)}
      <input
        id={id}
        type="number"
        dir="ltr"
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
          {t(error)}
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
  const t = useCopy();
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
    <div className="fs-keypad" dir="ltr" aria-label={t("Amount keypad")} data-over={over}>
      {["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "⌫"].map((key) => (
        <button
          key={key}
          type="button"
          aria-label={t(key === "⌫" ? "Delete digit" : key === "." ? "Decimal point" : key)}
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
  const t = useCopy();
  return (
    <Sheet
      title={title}
      trigger={
        <button type="button" className="fs-icon-button fs-info" aria-label={t(title)}>
          i
        </button>
      }
    >
      {children}
    </Sheet>
  );
}
export function CopyValue({
  value,
  label,
  icon,
}: {
  value: string;
  label: string;
  icon?: ReactNode;
}) {
  const t = useCopy();
  const [notice, setNotice] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setNotice("Copied");
    } catch {
      setNotice("Copy unavailable. Select the value to copy it.");
    }
  }
  return (
    <>
      {icon ? (
        <IconButton label={label} onClick={copy}>
          {icon}
        </IconButton>
      ) : (
        <Button type="button" variant="text" onClick={copy}>
          {t(label)}
        </Button>
      )}
      <span role="status" className="fs-muted">
        {t(notice)}
      </span>
    </>
  );
}
