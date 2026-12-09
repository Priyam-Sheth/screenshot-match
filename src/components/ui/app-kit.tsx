import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Link, type HistoryState } from "@tanstack/react-router";
import * as motion from "framer-motion/m";
import { ArrowLeft } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { ArrowRight } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { Bell } from "@phosphor-icons/react/dist/csr/Bell";
import { CaretRight } from "@phosphor-icons/react/dist/csr/CaretRight";
import { Check } from "@phosphor-icons/react/dist/csr/Check";
import { UserFocus } from "@phosphor-icons/react/dist/csr/UserFocus";
import { X } from "@phosphor-icons/react/dist/csr/X";
export { AppDrawer as Sheet } from "./app-drawer";
import { useAppStore } from "@/state/store";
import { appMoney, type Currency } from "@/lib/app-money";
import appIcon from "@/assets/generated/app-icon.webp";
import { haptic } from "@/lib/haptics";
import { translateText, useCopy, useLanguage } from "@/i18n/language";
import { uaeTime } from "@/lib/uae-dates";
import { DirhamDigits } from "./dirham";
import { NotificationIcon, RowIcon } from "./row-icon";
import { SuccessCheck } from "@/components/foundation/success-check";
export { Stepper } from "@/components/foundation/primitives";
export { Button } from "./button";
export { Switch } from "./switch";

const AmountAnimation = lazy(() => import("./amount-animation"));

export function AmountText({
  value,
  currency = "AED",
  signed = false,
  roll = false,
  tone = "default",
  showSymbol = true,
}: {
  value: number;
  currency?: Currency;
  signed?: boolean;
  roll?: boolean;
  tone?: "default" | "market";
  showSymbol?: boolean;
}) {
  const hidden = useAppStore((state) => state.hiddenAmounts);
  const reduced = useAppStore((state) => state.reduceMotion);
  const language = useLanguage();
  const money = appMoney(value, currency, signed, language);
  const visible = !showSymbol ? (
    <bdi dir="ltr">
      {money.sign}
      {money.amount}
    </bdi>
  ) : currency === "AED" ? (
    <DirhamDigits sign={money.sign} weight={740}>
      {money.amount}
    </DirhamDigits>
  ) : (
    <bdi dir="ltr" className="uae-money-unit">
      {money.visible}
    </bdi>
  );
  const canRoll =
    roll && !reduced && !globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const [previous, setPrevious] = useState(value);
  const [from, setFrom] = useState<number | null>(null);
  if (previous !== value) {
    setPrevious(value);
    if (canRoll && from === null) setFrom(previous);
  }
  return (
    <span
      className="fs-amount"
      data-market={tone === "market" && value !== 0 ? (value > 0 ? "gain" : "loss") : undefined}
    >
      <span className="sr-only">
        {hidden ? (language === "ar" ? "المبلغ مخفي" : "Amount hidden") : money.accessible}
      </span>
      <span aria-hidden="true">
        {hidden ? (
          "••••"
        ) : canRoll && from !== null ? (
          <Suspense fallback={visible}>
            <AmountAnimation
              from={from}
              value={value}
              currency={currency}
              signed={signed}
              language={language}
            />
          </Suspense>
        ) : (
          visible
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
  const t = useCopy();
  return <h2 className="fs-section-title">{translateText(t, children)}</h2>;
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
  after,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  to?: string | undefined;
  onClick?: (() => void) | undefined;
  arrow?: boolean;
  swipe?: () => void;
  after?: ReactNode;
}) {
  const t = useCopy();
  const rtl = useLanguage() === "ar";
  const start = useRef<number | null>(null);
  const swiped = useRef(false);
  const contents = (
    <>
      {leading ?? <RowIcon title={typeof title === "string" ? title : undefined} />}
      <span className="fs-row-copy">
        <span>{translateText(t, title)}</span>
        {subtitle && <span className="fs-muted">{translateText(t, subtitle)}</span>}
      </span>
      {trailing && <span className="fs-row-trailing">{translateText(t, trailing)}</span>}
      {arrow && <CaretRight className="fs-directional" size={16} aria-hidden="true" />}
    </>
  );
  return (
    <li
      data-swipe-row={Boolean(swipe)}
      onPointerDown={(event) => {
        swiped.current = false;
        if (swipe) start.current = event.clientX;
      }}
      onPointerUp={(event) => {
        if (
          swipe &&
          start.current !== null &&
          (rtl ? event.clientX - start.current : start.current - event.clientX) > 56
        ) {
          swiped.current = true;
          haptic("tick");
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
      {after}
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
  const t = useCopy();
  return (
    <button type="button" className="fs-chip" aria-pressed={selected} onClick={onClick}>
      {translateText(t, children)}
    </button>
  );
}
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  getLabel,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  getLabel?: (value: T) => ReactNode;
}) {
  const t = useCopy();
  return (
    <div className="fs-segmented" role="group" aria-label={t(label)}>
      {options.map((option) => (
        <Chip
          key={option}
          selected={option === value}
          onClick={() => {
            if (option !== value) haptic("select");
            onChange(option);
          }}
        >
          {getLabel ? getLabel(option) : option}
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
  name,
  "aria-haspopup": popup,
  "aria-expanded": expanded,
}: {
  label: string;
  children: ReactNode;
  onClick?: () => void;
  to?: string;
  state?: HistoryState;
  count?: number;
  name?: string;
  "aria-haspopup"?: "dialog";
  "aria-expanded"?: boolean;
}) {
  const t = useCopy();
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
    <Link
      to={to}
      {...(state ? { state } : {})}
      aria-label={name ?? t(label)}
      data-action={label}
      className="fs-icon-button"
    >
      {contents}
    </Link>
  ) : (
    <button
      type="button"
      aria-label={name ?? t(label)}
      aria-haspopup={popup}
      aria-expanded={expanded}
      data-action={label}
      className="fs-icon-button"
      onClick={onClick}
    >
      {contents}
    </button>
  );
}
export function NavBar({
  title,
  titleLayout,
  children,
  back,
  inbox,
  leading,
}: {
  title?: ReactNode;
  titleLayout?: string;
  children?: ReactNode;
  back?: string;
  inbox?: boolean;
  leading?: ReactNode;
}) {
  const t = useCopy();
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
            <ArrowLeft className="fs-directional" aria-hidden="true" />
          </IconButton>
        )}
        {leading}
        <span className="fs-nav-compact" aria-hidden="true">
          {scrolled ? translateText(t, title) : null}
        </span>
        {children}
        {inbox && (
          <IconButton
            label="Notifications"
            {...(unread ? { name: t("Notifications, {count} unread", { count: unread }) } : {})}
            to="/app/notifications"
            count={unread}
          >
            <Bell aria-hidden="true" />
          </IconButton>
        )}
      </header>
      {title && (
        <motion.h1
          className="fs-title"
          tabIndex={-1}
          {...(titleLayout ? { layoutId: titleLayout } : {})}
        >
          {translateText(t, title)}
        </motion.h1>
      )}
    </>
  );
}
export function NotificationCopy({
  message,
  amount,
  budget,
  values,
}: {
  message: string;
  amount?: number | undefined;
  budget?: number | undefined;
  values?: Readonly<Record<string, string>> | undefined;
}) {
  const t = useCopy();
  const translated =
    values && Object.fromEntries(Object.entries(values).map(([field, value]) => [field, t(value)]));
  if (budget !== undefined && amount !== undefined) {
    return t(message, { ...translated, amount: "\uE000", budget: "\uE001" })
      .split(/([\uE000\uE001])/)
      .map((part, index) =>
        part === "\uE000" || part === "\uE001" ? (
          <AmountText
            key={index}
            value={part === "\uE000" ? amount : budget}
            showSymbol={part === "\uE000"}
          />
        ) : (
          part
        ),
      );
  }
  if (amount === undefined) return t(message, translated);
  const marker = "\u0000";
  const [before, after] = t(message, { ...translated, amount: marker }).split(marker);
  return (
    <>
      {before}
      {after === undefined ? " · " : ""}
      <AmountText value={amount} />
      {after}
    </>
  );
}

export function Banner({
  id,
  title,
  body,
  to,
  amount,
  budget,
  time,
  data,
  onDismiss,
}: {
  id: string;
  title: string;
  body: string;
  to: string;
  amount?: number;
  budget?: number;
  time?: readonly [number, number];
  data?: Readonly<Record<string, string>>;
  onDismiss?: () => void;
}) {
  const t = useCopy();
  const language = useLanguage();
  return (
    <aside className="fs-banner" aria-live="polite">
      <Link to={to} className="fs-banner-link" onClick={onDismiss}>
        <span className="fs-banner-meta">
          <img className="fs-app-icon" src={appIcon} alt="" width={24} height={24} /> Trade Republic{" "}
          <small>{time ? uaeTime(...time, language) : t("now")}</small>
        </span>
        <strong className="fs-banner-title">
          <NotificationIcon item={{ id, path: to }} />
          <span>
            <NotificationCopy
              message={title}
              amount={body.includes("{amount}") ? undefined : amount}
              values={data}
            />
          </span>
        </strong>
        <span>
          <NotificationCopy
            message={body}
            amount={body.includes("{amount}") ? amount : undefined}
            budget={budget}
            values={data}
          />
        </span>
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
  const t = useCopy();
  return (
    <div role="status" className="fs-skeleton">
      <span className="sr-only">{t(label)}</span>
      <span />
      <span />
    </div>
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
  const t = useCopy();
  const rtl = useLanguage() === "ar";
  const [progress, setProgress] = useState(0);
  const [complete, setComplete] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const checkTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const confirmed = useRef(false);
  const start = useRef<number | null>(null);
  const progressRef = useRef(0);
  const reduced = useAppStore((state) => state.reduceMotion);
  const finish = () => {
    if (confirmed.current) return;
    confirmed.current = true;
    haptic("confirm");
    setComplete(true);
    setProgress(1);
    checkTimer.current = setTimeout(
      () => {
        confirmed.current = false;
        setComplete(false);
        setProgress(0);
      },
      reduced ? 0 : 350,
    );
    onConfirm();
  };
  const reset = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    start.current = null;
    progressRef.current = 0;
    if (!complete) setProgress(0);
  };
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      if (checkTimer.current) clearTimeout(checkTimer.current);
    },
    [],
  );
  return (
    <button
      type="button"
      className="fs-confirm-gesture"
      data-kind={kind}
      data-confirmed={complete}
      aria-label={t(label)}
      style={{ "--progress": progress } as CSSProperties}
      disabled={disabled || complete}
      onClick={(event) => {
        if (event.detail === 0 || reduced || matchMedia("(prefers-reduced-motion: reduce)").matches)
          finish();
      }}
      onPointerDown={(event) => {
        if (event.button !== 0 || reduced || matchMedia("(prefers-reduced-motion: reduce)").matches)
          return;
        event.currentTarget.setPointerCapture?.(event.pointerId);
        start.current = event.clientX;
        if (kind === "hold") {
          setProgress(1);
          timer.current = setTimeout(() => {
            reset();
            finish();
          }, 600);
        }
      }}
      onPointerMove={(event) => {
        if (kind !== "swipe" || start.current === null) return;
        progressRef.current = Math.max(
          0,
          Math.min(
            1,
            ((rtl ? -1 : 1) * (event.clientX - start.current)) /
              Math.max(1, event.currentTarget.clientWidth - 52),
          ),
        );
        setProgress(progressRef.current);
      }}
      onPointerCancel={reset}
      onPointerUp={() => {
        const passed = kind === "swipe" && progressRef.current >= 0.8;
        reset();
        if (passed) finish();
      }}
    >
      {kind === "swipe" && (
        <span className="fs-confirm-thumb">
          {complete ? (
            <Check aria-hidden="true" />
          ) : (
            <ArrowRight className="fs-directional" aria-hidden="true" />
          )}
        </span>
      )}
      {kind === "hold" && (
        <svg
          className="fs-hold-outline"
          viewBox="0 0 100 48"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <rect pathLength="1" x="1" y="1" width="98" height="46" rx="14" />
        </svg>
      )}
      <span>{t(label)}</span>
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
  return done ? <SuccessCheck /> : <UserFocus size={32} aria-hidden="true" />;
}

export { SuccessCheck };
