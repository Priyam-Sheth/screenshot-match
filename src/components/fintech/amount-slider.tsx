import { useId, useRef } from "react";
import * as Slider from "@radix-ui/react-slider";
import { AmountText } from "@/components/ui/app-kit";
import { amountDetents, nearestDetent } from "@/lib/detents";
import { haptic } from "@/lib/haptics";
import { appMoney } from "@/lib/app-money";
import { useCopy, useLanguage } from "@/i18n/language";

export function AmountSlider({
  label,
  value,
  max,
  onChange,
  detents = amountDetents(max),
  scale = 100,
  labels,
}: {
  label: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
  detents?: readonly number[];
  scale?: number;
  labels?: readonly string[];
}) {
  const t = useCopy();
  const language = useLanguage();
  const name = t(label);
  const labelId = useId();
  const fieldId = useId();
  const selected = Math.min(max, Math.max(0, value));
  const lastDetent = useRef(nearestDetent(selected, detents));
  const display = (amount: number) => (labels?.[amount] ? t(labels[amount]) : null);
  const update = (amount: number) => {
    const next = Math.min(max, Math.max(0, amount));
    const closest = nearestDetent(next, detents);
    if (closest !== lastDetent.current) {
      lastDetent.current = closest;
      haptic("tick");
    }
    onChange(next);
  };
  const step = (direction: -1 | 1) => {
    const points = direction === -1 ? [...detents].reverse() : detents;
    const next = points.find((point) => direction * (point - selected) > 0);
    if (next !== undefined) update(next);
  };
  return (
    <div className="fs-amount-slider">
      <label id={labelId} htmlFor={fieldId}>
        {name}
      </label>
      <div className="fs-slider-track">
        <output
          style={{
            insetInlineStart: `${Math.max(14, Math.min(86, (selected / Math.max(1, max)) * 100))}%`,
          }}
        >
          {display(selected) ?? <AmountText value={selected * scale} roll />}
        </output>
        <Slider.Root
          dir={language === "ar" ? "rtl" : "ltr"}
          min={0}
          max={Math.max(1, max)}
          step={scale === 1 ? 1 : 50}
          value={[selected]}
          onValueChange={([next]) => next !== undefined && update(next)}
          onValueCommit={([next]) => {
            if (next !== undefined) {
              const nearest = nearestDetent(next, detents);
              if (Math.abs(nearest - next) <= (labels ? 1 : 50)) update(nearest);
            }
          }}
        >
          <Slider.Track className="fs-slider-rail">
            <Slider.Range className="fs-slider-fill" />
            {detents
              .filter((detent) => detent > 0 && detent < max)
              .map((detent) => (
                <span
                  key={detent}
                  aria-hidden="true"
                  style={{ insetInlineStart: `${(detent / max) * 100}%` }}
                />
              ))}
          </Slider.Track>
          <Slider.Thumb
            aria-label={name}
            aria-valuetext={
              display(selected) ?? appMoney(selected * scale, "AED", false, language).accessible
            }
            className="fs-slider-thumb"
          />
        </Slider.Root>
      </div>
      <div className="fs-slider-fields">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label={t("Decrease {label}", { label: name })}
        >
          −
        </button>
        <input
          id={fieldId}
          type="number"
          dir="ltr"
          min={0}
          max={max}
          inputMode="numeric"
          value={selected}
          onChange={(event) => update(Number(event.currentTarget.value))}
        />
        <button
          type="button"
          onClick={() => step(1)}
          aria-label={t("Increase {label}", { label: name })}
        >
          +
        </button>
      </div>
    </div>
  );
}
