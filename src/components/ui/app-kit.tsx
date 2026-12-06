import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link, type HistoryState } from "@tanstack/react-router";
import NumberFlow from "@number-flow/react";
import { ArrowLeft } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { ArrowRight } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { Bell } from "@phosphor-icons/react/dist/csr/Bell";
import { CaretRight } from "@phosphor-icons/react/dist/csr/CaretRight";
import { Check } from "@phosphor-icons/react/dist/csr/Check";
import { UserFocus } from "@phosphor-icons/react/dist/csr/UserFocus";
import { X } from "@phosphor-icons/react/dist/csr/X";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "./dialog";
import { useAppStore } from "@/state/store";
import { appMoney, precision, type Currency } from "@/lib/app-money";
import appIcon from "@/assets/generated/app-icon.webp";
export { Stepper } from "@/components/foundation/primitives";
export { Button } from "./button";
export { Switch } from "./switch";

export function AmountText({
  value,
  currency = "AED",
  signed = false,
  roll = false,
  tone = "default",
}: {
  value: number;
  currency?: Currency;
  signed?: boolean;
  roll?: boolean;
  tone?: "default" | "market";
}) {
  const hidden = useAppStore((state) => state.hiddenAmounts);
  const reduced = useAppStore((state) => state.reduceMotion);
  const money = appMoney(value, currency, signed);
  const canRoll =
    roll && !reduced && !globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  return (
    <span
      className="fs-amount"
      data-market={tone === "market" && value !== 0 ? (value > 0 ? "gain" : "loss") : undefined}
    >
      <span className="sr-only">{hidden ? "Amount hidden" : money.accessible}</span>
      <span aria-hidden="true">
        {hidden ? (
          "••••"
        ) : roll ? (
          <NumberFlow
            value={value / 100}
            animated={canRoll}
            locales="en-AE"
            format={{
              ...precision,
              style: "currency",
              currency,
              currencyDisplay: "code",
              signDisplay: signed ? "exceptZero" : "auto",
            }}
          />
        ) : (
          money.visible
        )}
      </span>
    </span>
  );
}

export function Monogram({
  text,
  hue = 150,
  neutral = false,
}: {
  text: string;
  hue?: number;
  neutral?: boolean;
}) {
  return (
    <span
      className="fs-monogram"
      data-neutral={neutral}
      aria-hidden="true"
      style={{ "--monogram-hue": hue } as CSSProperties}
    >
      {text.slice(0, 2)}
    </span>
  );
}
export function SectionHeader({ children }: { children: ReactNode }) {
  return <h2 className="fs-section-title">{children}</h2>;
}
export function Group({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="fs-group">
      {title && <SectionHeader>{title}</SectionHeader>}
      <ul className="fs-list">{children}</ul>
    </section>
  );
}
export function ListRow({
  title,
  subtitle,
  leading,
  trailing,
  to,
  onClick,
  arrow = !!to,
  swipe,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  to?: string | undefined;
  onClick?: (() => void) | undefined;
  arrow?: boolean;
  swipe?: () => void;
}) {
  const start = useRef<number | null>(null);
  const swiped = useRef(false);
  const contents = (
    <>
      {leading}
      <span className="fs-row-copy">
        <span>{title}</span>
        {subtitle && <span className="fs-muted">{subtitle}</span>}
      </span>
      {trailing && <span className="fs-row-trailing">{trailing}</span>}
      {arrow && <CaretRight size={16} aria-hidden="true" />}
    </>
  );
  return (
    <li
      onPointerDown={(event) => {
        swiped.current = false;
        if (swipe) start.current = event.clientX;
      }}
      onPointerUp={(event) => {
        if (swipe && start.current !== null && start.current - event.clientX > 56) {
          swiped.current = true;
          swipe();
        }
        start.current = null;
      }}
    >
      {to ? (
        <Link
          to={to}
          className="fs-row"
          onClick={(event) => {
            if (swiped.current && event.detail > 0) {
              event.preventDefault();
              swiped.current = false;
            } else onClick?.();
          }}
        >
          {contents}
        </Link>
      ) : onClick ? (
        <button type="button" className="fs-row" onClick={onClick}>
          {contents}
        </button>
      ) : (
        <div className="fs-row">{contents}</div>
      )}
    </li>
  );
}
export function Chip({
  children,
  selected,
  onClick,
}: {
  children: ReactNode;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button type="button" className="fs-chip" aria-pressed={selected} onClick={onClick}>
      {children}
    </button>
  );
}
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="fs-segmented" role="group" aria-label={label}>
      {options.map((option) => (
        <Chip key={option} selected={option === value} onClick={() => onChange(option)}>
          {option}
        </Chip>
      ))}
    </div>
  );
}
export function IconButton({
  label,
  children,
  onClick,
  to,
  state,
  count,
}: {
  label: string;
  children: ReactNode;
  onClick?: () => void;
  to?: string;
  state?: HistoryState;
  count?: number;
}) {
  const contents = (
    <>
      {children}
      {!!count && (
        <span className="fs-count" aria-hidden="true">
          {count}
        </span>
      )}
    </>
  );
  return to ? (
    <Link to={to} {...(state ? { state } : {})} aria-label={label} className="fs-icon-button">
      {contents}
    </Link>
  ) : (
    <button type="button" aria-label={label} className="fs-icon-button" onClick={onClick}>
      {contents}
    </button>
  );
}
export function NavBar({
  title,
  children,
  back,
  inbox,
  leading,
}: {
  title?: string;
  children?: ReactNode;
  back?: string;
  inbox?: boolean;
  leading?: ReactNode;
}) {
  const unread = useAppStore(
    (state) => state.wallets[state.story].notifications.filter((item) => !item.read).length,
  );
  const header = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const scroll = header.current?.closest(".fs-scroll");
    const check = () => setScrolled((scroll?.scrollTop ?? 0) > 40);
    scroll?.addEventListener("scroll", check, { passive: true });
    check();
    return () => scroll?.removeEventListener("scroll", check);
  }, []);
  return (
    <>
      <header ref={header} className="fs-nav" data-scrolled={scrolled}>
        {back && (
          <IconButton label="Back" to={back}>
            <ArrowLeft aria-hidden="true" />
          </IconButton>
        )}
        {leading}
        <span className="fs-nav-compact" aria-hidden="true">
          {scrolled ? title : null}
        </span>
        {children}
        {inbox && (
          <IconButton
            label={unread ? `Notifications, ${unread} unread` : "Notifications"}
            to="/app/notifications"
            count={unread}
          >
            <Bell aria-hidden="true" />
          </IconButton>
        )}
      </header>
      {title && (
        <h1 className="fs-title" tabIndex={-1}>
          {title}
        </h1>
      )}
    </>
  );
}
export function Banner({
  title,
  body,
  to,
  onDismiss,
}: {
  title: string;
  body: string;
  to: string;
  onDismiss?: () => void;
}) {
  return (
    <aside className="fs-banner" aria-live="polite">
      <Link to={to} className="fs-banner-link" onClick={onDismiss}>
        <span className="fs-banner-meta">
          <img className="fs-app-icon" src={appIcon} alt="" width={24} height={24} /> Trade Republic{" "}
          <small>now</small>
        </span>
        <strong>{title}</strong>
        <span>{body}</span>
      </Link>
      {onDismiss && (
        <IconButton label="Dismiss notification" onClick={onDismiss}>
          <X aria-hidden="true" />
        </IconButton>
      )}
    </aside>
  );
}
export function Skeleton({ label }: { label: string }) {
  return (
    <div role="status" className="fs-skeleton">
      <span className="sr-only">{label}</span>
      <span />
      <span />
    </div>
  );
}

export function Sheet({
  title,
  trigger,
  open,
  onOpenChange,
  children,
  full,
  initialFocus,
  restoreFocus = true,
}: {
  title: string;
  trigger?: ReactNode;
  open?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  children: ReactNode;
  full?: boolean;
  initialFocus?: string;
  restoreFocus?: boolean;
}) {
  const start = useRef(0);
  const close = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const focusReturn = useRef<HTMLElement | null>(null);
  return (
    <Dialog {...(open === undefined ? {} : { open })} {...(onOpenChange ? { onOpenChange } : {})}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent
        variant="bottom"
        className={`fs-sheet${full ? " fs-sheet-full" : ""}`}
        aria-describedby={undefined}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          focusReturn.current =
            document.activeElement instanceof HTMLElement ? document.activeElement : null;
          const field =
            initialFocus &&
            heading.current?.parentElement?.querySelector<HTMLElement>(initialFocus);
          (field || heading.current)?.focus();
        }}
        onCloseAutoFocus={(event) => {
          if (!restoreFocus) {
            event.preventDefault();
          } else if (!trigger && focusReturn.current?.isConnected) {
            event.preventDefault();
            focusReturn.current.focus();
          }
        }}
      >
        <div
          className="fs-grabber"
          aria-hidden="true"
          onPointerDown={(event) => {
            start.current = event.clientY;
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerUp={(event) => {
            if (event.clientY - start.current > 65) close.current?.click();
          }}
        >
          <span />
        </div>
        <DialogTitle asChild>
          <h2 ref={heading} tabIndex={-1}>
            {title}
          </h2>
        </DialogTitle>
        <DialogClose ref={close} className="sr-only" tabIndex={-1}>
          Dismiss
        </DialogClose>
        {children}
      </DialogContent>
    </Dialog>
  );
}

function ConfirmGesture({
  kind,
  label,
  onConfirm,
  disabled,
}: {
  kind: "hold" | "swipe";
  label: string;
  onConfirm: () => void;
  disabled?: boolean | undefined;
}) {
  const [progress, setProgress] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const start = useRef<number | null>(null);
  const progressRef = useRef(0);
  const reset = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    start.current = null;
    progressRef.current = 0;
    setProgress(0);
  };
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  return (
    <button
      type="button"
      className="fs-confirm-gesture"
      data-kind={kind}
      aria-label={label}
      style={{ "--progress": progress } as CSSProperties}
      disabled={disabled}
      onClick={(event) => {
        if (event.detail === 0) onConfirm();
      }}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        start.current = event.clientX;
        if (kind === "hold") {
          setProgress(1);
          timer.current = setTimeout(() => {
            reset();
            onConfirm();
          }, 600);
        }
      }}
      onPointerMove={(event) => {
        if (kind !== "swipe" || start.current === null) return;
        progressRef.current = Math.max(
          0,
          Math.min(1, (event.clientX - start.current) / (event.currentTarget.clientWidth - 52)),
        );
        setProgress(progressRef.current);
      }}
      onPointerCancel={reset}
      onPointerUp={() => {
        const complete = kind === "swipe" && progressRef.current >= 0.8;
        reset();
        if (complete) onConfirm();
      }}
    >
      {kind === "swipe" && (
        <span className="fs-confirm-thumb">
          <ArrowRight aria-hidden="true" />
        </span>
      )}
      <span>{label}</span>
    </button>
  );
}
export function HoldToConfirm(props: {
  label: string;
  onConfirm: () => void;
  disabled?: boolean | undefined;
}) {
  return <ConfirmGesture kind="hold" {...props} />;
}
export function SwipeToConfirm(props: {
  label: string;
  onConfirm: () => void;
  disabled?: boolean | undefined;
}) {
  return <ConfirmGesture kind="swipe" {...props} />;
}
export function FaceGlyph({ done }: { done: boolean }) {
  return done ? <Check size={30} aria-hidden="true" /> : <UserFocus size={32} aria-hidden="true" />;
}
