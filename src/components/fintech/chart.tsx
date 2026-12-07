import { useEffect, useId, useMemo, useRef, useState, type PointerEvent } from "react";
import { scaleLinear } from "d3-scale";
import { area, curveMonotoneX, line } from "d3-shape";
import { useReducedMotion } from "framer-motion";
import * as motion from "framer-motion/m";
import { AmountText, Chip } from "@/components/ui/app-kit";
import { appMoney, percentage, type Currency } from "@/lib/app-money";
import { localeFor, useCopy, useLanguage } from "@/i18n/language";
import {
  chartRanges,
  livePrice,
  pointIndex,
  priceSeries,
  samplePrices,
  type ChartRange,
  type PricePoint,
} from "@/lib/chart-series";
import { useAppStore } from "@/state/store";
import { haptic } from "@/lib/haptics";

const changePeriods = ["Today", "Since buy", "1Y"] as const;
const width = 320;
const height = 115;

function chartGeometry(
  points: readonly PricePoint[],
  width: number,
  height: number,
  reference?: number,
) {
  const sampled = samplePrices(points);
  const values = points.map((point) => point.value);
  if (reference !== undefined) values.push(reference);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const margin = Math.max(1, (high - low) * 0.08);
  const x = scaleLinear()
    .domain([points[0]!.time, points.at(-1)!.time])
    .range([0, width]);
  const y = scaleLinear()
    .domain([low - margin, high + margin])
    .range([height, 0]);
  return {
    x,
    y,
    stroke:
      line<PricePoint>()
        .x((point) => x(point.time))
        .y((point) => y(point.value))
        .curve(curveMonotoneX)(sampled) ?? "",
    fill:
      area<PricePoint>()
        .x((point) => x(point.time))
        .y0(height)
        .y1((point) => y(point.value))
        .curve(curveMonotoneX)(sampled) ?? "",
  };
}

function useLivePrice(base: PricePoint, active: boolean) {
  const [updates, setUpdates] = useState<{ base: PricePoint; prices: PricePoint[] }>();
  const prices = updates?.base === base ? updates.prices : undefined;
  useEffect(() => {
    if (!active) return;
    let timer: ReturnType<typeof setTimeout>;
    function schedule() {
      if (document.hidden) return;
      timer = setTimeout(
        () => {
          setUpdates((previous) => {
            const current = previous?.base === base ? previous.prices : [];
            return { base, prices: [...current.slice(-11), livePrice(current.at(-1) ?? base)] };
          });
          schedule();
        },
        4000 + Math.random() * 2000,
      );
    }
    function visibility() {
      clearTimeout(timer);
      schedule();
    }
    schedule();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [active, base]);
  return prices;
}

export function AccountChart({
  value,
  movement,
  currency = "AED",
  label,
  roll,
  action,
  seed = label,
  volatility,
  headlineLayout,
  onLiveValue,
}: {
  value: number;
  movement: number;
  currency?: Currency;
  label: string;
  roll?: boolean;
  action?: React.ReactNode;
  seed?: string;
  volatility?: number;
  headlineLayout?: string;
  onLiveValue?: (source: number, current: number) => void;
}) {
  const t = useCopy();
  const language = useLanguage();
  const date = useAppStore((state) => state.demoNow);
  const masked = useAppStore((state) => state.hiddenAmounts);
  const reduced = useAppStore((state) => state.reduceMotion);
  const systemReduced = useReducedMotion();
  const still = reduced || systemReduced;
  const [range, setRange] = useState<ChartRange>("1D");
  const [period, setPeriod] = useState(0);
  const [cursor, setCursor] = useState<number | null>(null);
  const previousBoundary = useRef<number | null>(null);
  const gradient = useId();
  const intraday = range === "1D";
  const base = useMemo(
    () =>
      priceSeries({
        seed,
        date,
        range,
        finalValue: value,
        dayMovement: movement,
        usd: currency === "USD",
        ...(volatility === undefined ? {} : { volatility }),
      }),
    [seed, date, range, value, movement, currency, volatility],
  );
  const prices = useLivePrice(base.at(-1)!, intraday && !still);
  const points = intraday && prices ? [...base, ...prices] : base;
  const last = points.at(-1)!;
  useEffect(() => onLiveValue?.(value, last.value), [onLiveValue, value, last.value]);
  const maxIndex = points.length - 1;
  const point = cursor === null ? null : points[Math.min(maxIndex, cursor)]!;
  const previousClose = Math.max(0, value - movement);
  const periodStart = intraday ? previousClose : points[0]!.value;
  const comparisonStart =
    period === 0 || !intraday
      ? periodStart
      : Math.max(0, last.value - movement * [1, 4.18, 9.91][period]!);
  const current = point?.value ?? last.value;
  const displayedStart = point ? periodStart : comparisonStart;
  const net = current - displayedStart;
  const percent = displayedStart ? (net / displayedStart) * 100 : 0;
  const direction = last.value - periodStart;
  const colour = direction > 0 ? "#00843D" : direction < 0 ? "#C5221F" : "#000";
  const geometry = chartGeometry(points, width, height, intraday ? previousClose : undefined);
  const formattedDate = new Intl.DateTimeFormat(localeFor(language), {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Dubai",
    calendar: "gregory",
    numberingSystem: "latn",
    ...(intraday ? { hour: "numeric", minute: "2-digit", hour12: true } : { year: "numeric" }),
  }).format(new Date(point?.time ?? last.time));
  const directionWord = direction > 0 ? "Gain" : direction < 0 ? "Loss" : "Unchanged";
  const chartName = masked
    ? t("{label}. Amount hidden.", { label: t(label) })
    : t("{label} for {range}. Latest value {value}. {change} {percent}.", {
        label: t(label),
        range: t(range),
        value: appMoney(last.value, currency, false, language).accessible,
        change: t(directionWord),
        percent: percentage(periodStart ? (direction / periodStart) * 100 : 0),
      });
  const changeCursor = (index: number, tactile = false) => {
    const bucket = Math.floor(points[index]!.time / (intraday ? 3_600_000 : 86_400_000));
    if (tactile && previousBoundary.current !== null && previousBoundary.current !== bucket)
      haptic("tick");
    previousBoundary.current = bucket;
    setCursor(index);
  };
  const release = () => {
    previousBoundary.current = null;
    setCursor(null);
  };
  const scrub = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width)
      changeCursor(
        pointIndex((event.clientX - rect.left) / rect.width, points.length),
        event.pointerType === "touch",
      );
  };
  return (
    <section className="fs-chart-block" aria-label={label}>
      <div className="fs-balance-line">
        <motion.p
          className="fs-price-title"
          {...(headlineLayout && !still ? { layoutId: headlineLayout } : {})}
        >
          <button
            type="button"
            aria-label={t("Change period. {period}", { period: t(changePeriods[period]!) })}
            onClick={() => setPeriod((period + 1) % changePeriods.length)}
          >
            <AmountText
              value={current}
              currency={currency}
              roll={Boolean(roll || point || prices?.length)}
            />
          </button>
        </motion.p>
        {action}
      </div>
      {point && <p className="fs-muted fs-chart-date">{formattedDate}</p>}
      <p className={masked || !net ? "fs-muted" : net < 0 ? "fs-market-loss" : "fs-market-gain"}>
        {masked ? (
          t("Amounts hidden")
        ) : (
          <>
            <AmountText value={net} currency={currency} signed roll />{" "}
            <bdi dir="ltr">({percentage(percent)})</bdi>{" "}
            <span>{t(net < 0 ? "loss" : net > 0 ? "gain" : "unchanged")}</span>
            {!point && <span> · {t(intraday ? changePeriods[period]! : range)}</span>}
          </>
        )}
      </p>
      <div
        className="fs-chart-hit"
        role="slider"
        tabIndex={0}
        aria-label={t("Chart timeline")}
        aria-valuemin={0}
        aria-valuemax={maxIndex}
        aria-valuenow={cursor ?? maxIndex}
        aria-valuetext={
          masked
            ? formattedDate
            : `${formattedDate}, ${appMoney(current, currency, false, language).accessible}`
        }
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          scrub(event);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) scrub(event);
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onBlur={release}
        onKeyDown={(event) => {
          const index = cursor ?? maxIndex;
          switch (event.key) {
            case "Escape":
              release();
              break;
            case "Home":
              changeCursor(0);
              break;
            case "End":
              changeCursor(maxIndex);
              break;
            case "ArrowLeft":
            case "ArrowDown":
              changeCursor(Math.max(0, index - 1));
              break;
            case "ArrowRight":
            case "ArrowUp":
              changeCursor(Math.min(maxIndex, index + 1));
              break;
            default:
              return;
          }
          event.preventDefault();
        }}
      >
        <svg
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={chartName}
        >
          <defs>
            <linearGradient
              id={gradient}
              x1="0"
              x2="0"
              y1="0"
              y2="1"
              gradientUnits="objectBoundingBox"
            >
              <stop stopColor={colour} stopOpacity={0.1} />
              <stop offset="100%" stopColor={colour} stopOpacity={0} />
            </linearGradient>
          </defs>
          {intraday && (
            <path
              d={`M0 ${geometry.y(previousClose)}H${width}`}
              stroke="#93969d"
              strokeDasharray="3 4"
            >
              <title>{t("Previous close")}</title>
            </path>
          )}
          <motion.path
            d={geometry.fill}
            initial={false}
            animate={{ d: geometry.fill }}
            transition={{ duration: still ? 0 : 0.35 }}
            fill={`url(#${gradient})`}
          />
          <motion.path
            d={geometry.stroke}
            initial={false}
            animate={{ d: geometry.stroke }}
            transition={{ duration: still ? 0 : 0.35 }}
            fill="none"
            stroke={colour}
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
          {point && (
            <g aria-hidden="true">
              <path d={`M${geometry.x(point.time)} 0V${height}`} stroke="#6b7079" />
              <circle
                cx={geometry.x(point.time)}
                cy={geometry.y(point.value)}
                r="3.5"
                fill={colour}
              />
            </g>
          )}
        </svg>
      </div>
      <ul className="sr-only">
        <li>{chartName}</li>
      </ul>
      <div className="fs-chart-ranges" role="group" aria-label={t("Chart range")}>
        {chartRanges.map((item) => (
          <Chip
            key={item}
            selected={range === item}
            onClick={() => {
              release();
              setRange(item);
            }}
          >
            {item}
          </Chip>
        ))}
      </div>
    </section>
  );
}

export function Sparkline({
  seed,
  value,
  movement,
  label = "Today",
  tone,
}: {
  seed: string;
  value: number;
  movement: number;
  label?: string;
  tone?: "gold";
}) {
  const t = useCopy();
  const masked = useAppStore((state) => state.hiddenAmounts);
  const date = useAppStore((state) => state.demoNow);
  if (masked) return null;
  const points = priceSeries({ seed, date, range: "1D", finalValue: value, dayMovement: movement });
  const start = value - movement;
  const change = start ? (movement / start) * 100 : 0;
  const chart = chartGeometry(points, 40, 16);
  return (
    <svg
      className="fs-sparkline"
      viewBox="0 0 40 16"
      role="img"
      aria-label={`${t(label)} ${percentage(change)}`}
    >
      <path
        d={chart.stroke}
        pathLength="1"
        fill="none"
        stroke={
          tone === "gold" ? "#8a7047" : movement > 0 ? "#00843D" : movement < 0 ? "#C5221F" : "#000"
        }
        strokeWidth="1.25"
      />
    </svg>
  );
}
