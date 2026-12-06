import { useId, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { Minus } from "@phosphor-icons/react/dist/csr/Minus";
import { Plus } from "@phosphor-icons/react/dist/csr/Plus";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/money";
import type { Fils } from "@/data/scenarios";
export { Button } from "@/components/ui/button";
export { Card } from "@/components/ui/card";
export { Switch } from "@/components/ui/switch";
export function VisuallyHidden({ children, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span {...props} className={cn("sr-only", props.className)}>
      {children}
    </span>
  );
}
export function Money({
  amount,
  className,
  signed = false,
  decorative = false,
}: {
  amount: Fils;
  className?: string;
  signed?: boolean;
  decorative?: boolean;
}) {
  const money = formatMoney(amount, { signed });
  return (
    <span className={cn("tr-money", className)} aria-hidden={decorative || undefined}>
      <span aria-hidden="true">{money.visible}</span>
      {!decorative && <VisuallyHidden>{money.accessible}</VisuallyHidden>}
    </span>
  );
}
export function GlassBar({
  children,
  onInk = false,
  ...props
}: HTMLAttributes<HTMLDivElement> & { onInk?: boolean }) {
  return (
    <div {...props} className={cn("tr-glass", onInk && "tr-glass-on-ink", props.className)}>
      {children}
    </div>
  );
}
export function ExampleTag() {
  return <span className="tr-example">Example</span>;
}
export function SkipLink({ target = "main-content" }: { target?: string }) {
  return (
    <a className="tr-skip" href={`#${target}`}>
      Skip to content
    </a>
  );
}
export function LiveRegion({ children }: { children?: ReactNode }) {
  return (
    <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
      {children}
    </span>
  );
}
export function Sheet({
  title,
  description,
  trigger,
  children,
  defaultOpen = false,
  open,
  onOpenChange,
  headingLevel = "h2",
}: {
  title: string;
  description?: string;
  trigger?: ReactNode;
  children?: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  headingLevel?: "h1" | "h2";
}) {
  const controlled = open === undefined ? {} : { open };
  const heading = useRef<HTMLHeadingElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  return (
    <Dialog defaultOpen={defaultOpen} {...controlled} {...(onOpenChange ? { onOpenChange } : {})}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent
        variant="bottom"
        {...(description ? {} : { "aria-describedby": undefined })}
        onOpenAutoFocus={(event) => {
          previousFocus.current =
            document.activeElement instanceof HTMLElement ? document.activeElement : null;
          event.preventDefault();
          heading.current?.focus();
        }}
        onCloseAutoFocus={(event) => {
          if (
            !trigger &&
            previousFocus.current?.isConnected &&
            previousFocus.current !== document.body
          ) {
            event.preventDefault();
            previousFocus.current.focus();
          }
        }}
      >
        <DialogTitle asChild>
          {headingLevel === "h1" ? (
            <h1 ref={heading} tabIndex={-1}>
              {title}
            </h1>
          ) : (
            <h2 ref={heading} tabIndex={-1}>
              {title}
            </h2>
          )}
        </DialogTitle>
        {description && <DialogDescription>{description}</DialogDescription>}
        {children}
      </DialogContent>
    </Dialog>
  );
}
export function Ring({
  percentage,
  label,
  size = "list",
  values = [],
}: {
  percentage: number;
  label: string;
  size?: "list" | "card";
  values?: readonly string[];
}) {
  const percent = Math.min(100, Math.max(0, Number.isFinite(percentage) ? percentage : 0));
  const dimension = size === "card" ? 40 : 28;
  const center = dimension / 2;
  const radius = (dimension - 3) / 2;
  const circumference = 2 * Math.PI * radius;
  return (
    <>
      <span
        role="img"
        aria-label={`${label}: ${percent}%${values.length ? `. ${values.join(". ")}` : ""}`}
        className={cn("tr-ring", size === "card" && "tr-ring-card")}
      >
        <svg viewBox={`0 0 ${dimension} ${dimension}`} aria-hidden="true">
          <circle cx={center} cy={center} r={radius} className="tr-ring-track" />
          <circle
            cx={center}
            cy={center}
            r={radius}
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - percent / 100)}
            transform={`rotate(-90 ${center} ${center})`}
            className="tr-ring-progress"
          />
        </svg>
      </span>
      <ul className="sr-only">
        <li>
          {label}: {percent}%
        </li>
        {values.map((value, index) => (
          <li key={index}>{value}</li>
        ))}
      </ul>
    </>
  );
}
export function Stepper({
  label,
  value,
  min,
  max,
  step,
  onChange,
  disabled = false,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState("");
  const update = (next: number) => {
    setDraft(null);
    setError("");
    onChange(next);
  };
  const validate = (raw: string) => {
    const next = Number(raw);
    if (
      raw.trim() === "" ||
      !Number.isFinite(next) ||
      next < min ||
      next > max ||
      Math.abs((next - min) / step - Math.round((next - min) / step)) > 0.000001
    ) {
      setError(`Choose a value from ${min} to ${max} in steps of ${step}.`);
      return;
    }
    update(next);
  };
  return (
    <div className="tr-stepper">
      <label htmlFor={id}>{label}</label>
      <div className="tr-stepper-controls">
        <Button
          type="button"
          variant="secondary"
          size="icon"
          aria-label={`Decrease ${label}`}
          disabled={disabled || value <= min}
          onClick={() => update(Math.max(min, value - step))}
        >
          <Minus aria-hidden="true" />
        </Button>
        <input
          id={id}
          type="number"
          inputMode="decimal"
          className="tr-number"
          value={draft ?? value}
          min={min}
          max={max}
          step={step}
          required
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => {
            setDraft(event.target.value);
            setError("");
          }}
          onBlur={(event) => validate(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              validate(event.currentTarget.value);
            }
          }}
        />
        <Button
          type="button"
          variant="secondary"
          size="icon"
          aria-label={`Increase ${label}`}
          disabled={disabled || value >= max}
          onClick={() => update(Math.min(max, value + step))}
        >
          <Plus aria-hidden="true" />
        </Button>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-loss text-caption">
          {error}
        </p>
      )}
    </div>
  );
}
