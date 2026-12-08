import { useCopy } from "@/i18n/language";
import { percentage } from "@/lib/app-money";
import { chartGeometry } from "@/lib/chart-geometry";
import { priceSeries } from "@/lib/chart-series";
import { useAppStore } from "@/state/store";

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
