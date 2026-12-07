import { useState } from "react";
import { chartGeometry } from "@/lib/chart-geometry";
import { pointIndex, priceSeries } from "@/lib/chart-series";
import type { LandingLocale } from "./copy";
import { landingAmount } from "./format";
import { LandingMoney } from "./money";

const points = priceSeries({
  seed: "ISAC",
  date: "2026-12-28",
  range: "1M",
  finalValue: 100_000,
  dayMovement: 830,
});
const geometry = chartGeometry(points, 266, 56);

export default function InvestChart({ locale }: { locale: LandingLocale }) {
  const [index, setIndex] = useState(points.length - 1);
  const point = points[index]!;
  const date = new Intl.DateTimeFormat(locale === "en" ? "en-AE" : "ar-AE", {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Dubai",
    numberingSystem: "latn",
  }).format(point.time);
  const label = locale === "en" ? "Explore the example chart" : "استكشف الرسم البياني التوضيحي";
  const current = `${date}, ${landingAmount(point.value, locale)} ${locale === "en" ? "dirhams" : "درهم"}`;
  return (
    <div className="landing-invest-chart">
      <div className="landing-chart-value">
        <LandingMoney locale={locale} value={point.value} />
        <span>{date}</span>
      </div>
      <svg
        viewBox="0 0 274 64"
        role="img"
        aria-label={`${label}. ${current}`}
        onPointerMove={(event) => {
          if (event.buttons !== 1) return;
          const box = event.currentTarget.getBoundingClientRect();
          setIndex(pointIndex((event.clientX - box.left) / box.width, points.length));
        }}
      >
        <g transform="translate(4 4)">
          <path d={geometry.stroke} fill="none" stroke="currentColor" strokeWidth="1.6" />
          <circle
            cx={geometry.x(point.time)}
            cy={geometry.y(point.value)}
            r="3"
            fill="currentColor"
          />
        </g>
      </svg>
      <ul className="sr-only">
        <li>{current}</li>
      </ul>
      <label className="sr-only" htmlFor="landing-chart-scrub">
        {label}
      </label>
      <input
        id="landing-chart-scrub"
        type="range"
        dir="ltr"
        min={0}
        max={points.length - 1}
        value={index}
        aria-valuetext={current}
        onChange={(event) => setIndex(Number(event.target.value))}
      />
    </div>
  );
}
