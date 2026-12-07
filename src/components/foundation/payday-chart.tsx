import type { ReactNode } from "react";

export const paydayTones = ["#151515", "#535b62", "#7d776d", "#8d9a8b", "#b2b2b2", "#d0d0d0"];
const darkTones = ["#fff", "#d9d4ce", "#c5bab3", "#ac9e99", "#938782", "#777"];

export function PaydayChart({
  values,
  salary,
  inverse = false,
  description,
  children,
}: {
  values: readonly number[];
  salary: number;
  inverse?: boolean;
  description: string;
  children: ReactNode;
}) {
  const tones = inverse ? darkTones : paydayTones;
  let offset = 0;
  return (
    <>
      <svg viewBox="0 0 180 180" role="img" aria-label={description}>
        {values.map((amount, index) => {
          const ratio = salary > 0 ? (amount * 100) / salary : 0;
          const start = offset;
          offset += ratio;
          return (
            ratio > 0 && (
              <circle
                key={index}
                cx="90"
                cy="90"
                r="77"
                fill="none"
                stroke={tones[index]}
                strokeWidth="12"
                pathLength="100"
                strokeDasharray={`${Math.max(0, ratio - 0.6)} ${Math.min(100, 100 - ratio + 0.6)}`}
                strokeDashoffset={-start}
                transform="rotate(-90 90 90)"
              />
            )
          );
        })}
      </svg>
      <span>{children}</span>
      <ul className="sr-only">
        <li>{description}</li>
      </ul>
    </>
  );
}
