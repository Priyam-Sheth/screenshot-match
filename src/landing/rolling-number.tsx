import { useEffect, useState } from "react";
import NumberFlow from "@number-flow/react";

export default function AnimatedNumber({
  value,
  initial,
  format,
}: {
  value: number;
  initial: number;
  format?: Intl.NumberFormatOptions;
}) {
  const [display, setDisplay] = useState(initial);
  useEffect(() => {
    const timer = window.setTimeout(() => setDisplay(value), 80);
    return () => window.clearTimeout(timer);
  }, [value]);
  return <NumberFlow value={display} locales="en-AE" {...(format ? { format } : {})} />;
}
