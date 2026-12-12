import { AmountText } from "@/components/ui/app-kit";
import { useCopy, useLanguage } from "@/i18n/language";
import { appMoney, type Currency } from "@/lib/app-money";
import {
  percentOf,
  rateText,
  returnPercent,
  signedPercent,
  spokenPercent,
} from "@/lib/format/percent";
import { useAppStore } from "@/state/store";

export function Performance({
  amount,
  base,
  period,
  currency = "AED",
  roll,
  marketQuote,
}: {
  amount: number;
  base: number;
  period: string;
  currency?: Currency;
  roll?: boolean;
  marketQuote?: boolean;
}) {
  const hidden = useAppStore((state) => state.hiddenAmounts);
  const t = useCopy();
  const language = useLanguage();
  if (hidden) return <span className="fs-muted">{t("Amounts hidden")}</span>;
  const percent = marketQuote && base > 0 ? percentOf(amount, base) : returnPercent(amount, base);
  const duration = t(
    (
      { "1D": "Today", "1W": "1 week", "1M": "1 month", "1Y": "1 year", Max: "3 years" } as Record<
        string,
        string
      >
    )[period] ?? period,
  );
  const accessible = `${appMoney(amount, currency, true, language).accessible}, ${percent === undefined ? duration : spokenPercent(percent, duration, language)}`;
  return (
    <span
      className={amount === 0 ? "fs-muted" : amount < 0 ? "fs-market-loss" : "fs-market-gain"}
      data-performance
    >
      <span className="sr-only">{accessible}</span>
      <span aria-hidden="true">
        <bdi dir="ltr">
          {amount === 0 && "+"}
          <AmountText value={amount} currency={currency} signed {...(roll ? { roll } : {})} />
          {percent !== undefined && ` (${signedPercent(percent)})`}
        </bdi>{" "}
        <span className="fs-performance-period">
          <span className="fs-performance-separator">· </span>
          {t(period)}
        </span>
      </span>
    </span>
  );
}

export function FeeAmount({
  amount,
  base,
  annualRate,
}: {
  amount: number;
  base: number;
  annualRate?: number;
}) {
  const t = useCopy();
  const hidden = useAppStore((state) => state.hiddenAmounts);
  if (!amount) return <span>{t("No fee")}</span>;
  if (hidden) return <AmountText value={amount} />;
  return (
    <span>
      <AmountText value={amount} />
      {base > 0 && (
        <>
          {" "}
          <bdi dir="ltr">({rateText(annualRate ?? percentOf(amount, base))})</bdi>
          {annualRate !== undefined && <> {t("per year")}</>}
        </>
      )}
    </span>
  );
}

export function SalaryShare({ value }: { value: number }) {
  const t = useCopy();
  const hidden = useAppStore((state) => state.hiddenAmounts);
  return hidden ? null : (
    <span className="fs-muted">
      {t("{percent} of salary", {
        percent: `\u2066${value < 0 ? signedPercent(value) : rateText(value)}\u2069`,
      })}
    </span>
  );
}

export function PlanPartAmount({
  amount,
  share,
  roll,
}: {
  amount: number;
  share: number;
  roll?: boolean;
}) {
  return (
    <span className="fs-market-amounts" data-salary-share={share}>
      <AmountText value={amount} {...(roll ? { roll } : {})} />
      <SalaryShare value={share} />
    </span>
  );
}
