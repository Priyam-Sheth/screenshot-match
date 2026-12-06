import { useState, type PointerEvent } from "react";
import { AmountText, Chip } from "@/components/ui/app-kit";
import { appMoney, percentage, type Currency } from "@/lib/app-money";
import { offsetDate } from "@/data/app-demo";
import { useAppStore } from "@/state/store";

const ranges = ["1D", "1W", "1M", "1Y", "Max"] as const;
const periods = [1, 7, 30, 365, 1080] as const;
const shape = [
  21, 28, 24, 36, 34, 45, 37, 32, 46, 44, 58, 53, 56, 49, 64, 59, 74, 69, 71, 66, 76, 80, 75, 86,
];
const changePeriods = ["Today", "Since buy", "1Y"] as const;

export function AccountChart({
  value,
  movement,
  currency = "AED",
  label,
  roll,
  action,
}: {
  value: number;
  movement: number;
  currency?: Currency;
  label: string;
  roll?: boolean;
  action?: React.ReactNode;
}) {
  const date = useAppStore((state) => state.date);
  const masked = useAppStore((state) => state.hiddenAmounts);
  const [range, setRange] = useState(0);
  const [period, setPeriod] = useState(0);
  const [cursor, setCursor] = useState<number | null>(null);
  const count = shape.length - 1;
  const points = shape.map((y, index) => {
    const turn = range ? Math.sin(index * (0.8 + range * 0.19)) * 11 : 0;
    return [(index * 320) / count, 105 - y - turn] as const;
  });
  const path = points
    .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`)
    .join(" ");
  const net = Math.round(movement * [1, 4.18, 9.91][period]!);
  const yRange = Math.max(1, points[0]![1] - points[count]![1]);
  const current =
    cursor === null
      ? value
      : Math.max(
          0,
          value - Math.round(((points[cursor]![1] - points[count]![1]) * Math.abs(net)) / yRange),
        );
  const currentDate = offsetDate(
    cursor === null ? 0 : -Math.round(((count - cursor) * periods[range]!) / count),
    date,
  );
  const formattedDate = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${currentDate}T12:00:00Z`));
  const point = cursor === null ? null : points[cursor];
  const change = value ? (net / value) * 100 : 0;
  const chartName = masked
    ? `${label}. Amount hidden.`
    : `${label} for ${ranges[range]}. Latest value ${appMoney(value, currency).accessible}. ${percentage(change)} ${changePeriods[period]}.`;
  const scrub = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const index = Math.min(
      count,
      Math.max(0, Math.round(((event.clientX - box.left) / box.width) * count)),
    );
    if (event.pointerType === "touch" && index !== cursor) navigator.vibrate?.(5);
    setCursor(index);
  };
  return (
    <section className="fs-chart-block" aria-label={label}>
      <div className="fs-balance-line">
        <p className="fs-price-title">
          <button
            type="button"
            aria-label={`Change period. ${changePeriods[period]}`}
            onClick={() => setPeriod((period + 1) % changePeriods.length)}
          >
            <AmountText
              value={current}
              currency={currency}
              roll={Boolean(roll && cursor === null)}
            />
          </button>
        </p>
        {action}
      </div>
      <p
        className={
          cursor === null && !masked ? (net < 0 ? "fs-market-loss" : "fs-market-gain") : "fs-muted"
        }
      >
        {cursor !== null ? (
          formattedDate
        ) : masked ? (
          "Amounts hidden"
        ) : (
          <>
            <AmountText value={net} currency={currency} signed /> ({percentage(change)}){" "}
            {changePeriods[period] === "Today" ? "today" : changePeriods[period]}
          </>
        )}
      </p>
      <div
        className="fs-chart-hit"
        role="slider"
        tabIndex={0}
        aria-label="Chart timeline"
        aria-valuemin={0}
        aria-valuemax={count}
        aria-valuenow={cursor ?? count}
        aria-valuetext={
          masked ? formattedDate : `${formattedDate}, ${appMoney(current, currency).accessible}`
        }
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          scrub(event);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) scrub(event);
        }}
        onPointerUp={() => setCursor(null)}
        onPointerCancel={() => setCursor(null)}
        onBlur={() => setCursor(null)}
        onKeyDown={(event) => {
          const index = cursor ?? count;
          const key = event.key;
          if (!["ArrowLeft", "ArrowRight", "Home", "End", "Escape"].includes(key)) return;
          event.preventDefault();
          setCursor(
            key === "Escape"
              ? null
              : key === "Home"
                ? 0
                : key === "End"
                  ? count
                  : Math.max(0, Math.min(count, index + (key === "ArrowLeft" ? -1 : 1))),
          );
        }}
      >
        <svg viewBox="0 0 320 115" preserveAspectRatio="none" role="img" aria-label={chartName}>
          <path d={`${path} L320 114 L0 114 Z`} fill="#121212" fillOpacity="0.07" />
          <path
            d={path}
            fill="none"
            stroke="#151515"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
          {point && (
            <>
              <path d={`M${point[0]} 0V115`} stroke="#6b7079" />
              <circle cx={point[0]} cy={point[1]} r="4" fill="#000" />
            </>
          )}
        </svg>
      </div>
      <ul className="sr-only">
        <li>{chartName}</li>
      </ul>
      <div className="fs-chart-ranges" role="group" aria-label="Chart range">
        {ranges.map((item, index) => (
          <Chip key={item} selected={range === index} onClick={() => setRange(index)}>
            {item}
          </Chip>
        ))}
      </div>
    </section>
  );
}
