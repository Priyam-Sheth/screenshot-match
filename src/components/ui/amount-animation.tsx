import { useEffect, useState } from "react";
import NumberFlow from "@number-flow/react";
import { precision, type Currency } from "@/lib/app-money";

export default function AmountAnimation({
  from,
  value,
  currency,
  signed,
}: {
  from: number;
  value: number;
  currency: Currency;
  signed: boolean;
}) {
  const [animatedValue, setAnimatedValue] = useState(from);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setAnimatedValue(value));
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return (
    <NumberFlow
      value={animatedValue / 100}
      locales="en-AE"
      format={{
        ...precision,
        style: "currency",
        currency,
        currencyDisplay: "code",
        signDisplay: signed ? "exceptZero" : "auto",
      }}
    />
  );
}
