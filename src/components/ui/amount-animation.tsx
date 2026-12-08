import { useEffect, useState } from "react";
import NumberFlow from "@number-flow/react";
import { precision, type Currency } from "@/lib/app-money";
import { localeFor, type AppLanguage } from "@/i18n/language";
import { DirhamDigits } from "./dirham";

export default function AmountAnimation({
  from,
  value,
  currency,
  signed,
  language,
}: {
  from: number;
  value: number;
  currency: Currency;
  signed: boolean;
  language: AppLanguage;
}) {
  const [animatedValue, setAnimatedValue] = useState(from);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setAnimatedValue(value));
    return () => cancelAnimationFrame(frame);
  }, [value]);
  const sign = animatedValue < 0 ? "−" : signed && animatedValue > 0 ? "+" : "";
  const digits = (
    <NumberFlow
      value={(currency === "AED" ? Math.abs(animatedValue) : animatedValue) / 100}
      locales={localeFor(language)}
      format={{
        ...precision,
        numberingSystem: "latn",
        ...(currency === "AED"
          ? { style: "decimal" }
          : {
              style: "currency",
              currency,
              currencyDisplay: "code",
              signDisplay: signed ? "exceptZero" : "auto",
            }),
      }}
    />
  );
  return currency === "AED" ? (
    <DirhamDigits sign={sign} weight={740}>
      {digits}
    </DirhamDigits>
  ) : (
    <bdi dir="ltr" className="uae-money-unit">
      {digits}
    </bdi>
  );
}

export function WeightAnimation({ from, value }: { from: number; value: number }) {
  const [animatedValue, setAnimatedValue] = useState(from);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setAnimatedValue(value));
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return (
    <NumberFlow
      value={animatedValue}
      format={{ minimumFractionDigits: 4, maximumFractionDigits: 4, numberingSystem: "latn" }}
    />
  );
}
