import { useCopy, useLanguage } from "@/i18n/language";
import { returnPercent, spokenPercent } from "@/lib/format/percent";
import { chartGeometry } from "@/lib/chart-geometry";
import { priceSeries } from "@/lib/chart-series";
import { useAppStore } from "@/state/store";

export function Sparkline({
  seed,
  value,
  movement,
  label = "Today",
  tone,
  period = "Today",
}: {
  seed: string;
  value: number;
  movement: number;
  label?: string;
  tone?: "gold";
  period?: string;
}) {
  const t = useCopy();
  const language = useLanguage();
  const masked = useAppStore((state) => state.hiddenAmounts);
  const date = useAppStore((state) => state.demoNow);
  if (masked) return null;
  const points = priceSeries({ seed, date, range: "1D", finalValue: value, dayMovement: movement });
  const start = value - movement;
  const change = returnPercent(movement, start);
  const chart = chartGeometry(points, 40, 16);
  return (
    <svg
      className="fs-sparkline"
      viewBox="0 0 40 16"
      role="img"
      aria-label={`${t(label)} · ${change === undefined ? t(period) : spokenPercent(change, t(period), language)}`}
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
