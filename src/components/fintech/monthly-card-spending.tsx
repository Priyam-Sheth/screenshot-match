import { Link } from "@tanstack/react-router";
import { AmountText, SectionHeader } from "@/components/ui/app-kit";
import { useCopy } from "@/i18n/language";
import { monthlyCardSpending } from "@/lib/monthly-card-spending";
import { useAppStore, useWallet } from "@/state/store";
import { percentOf, rateText } from "@/lib/format/percent";

export function SpendingChart({ rows, total }: ReturnType<typeof monthlyCardSpending>) {
  const t = useCopy();
  const masked = useAppStore((state) => state.hiddenAmounts);
  if (!total) return null;
  const descriptions = rows.map(
    ({ category, amount }) => `${t(category)} ${rateText(percentOf(amount, total))}`,
  );
  return (
    <>
      <div
        className="fs-allocation"
        role="img"
        aria-label={masked ? t("Card spending") : descriptions.join(", ")}
      >
        {rows.map(({ category, amount, color }) => (
          <span key={category} style={{ flex: amount, background: color }} />
        ))}
      </div>
      {!masked && (
        <ul className="sr-only">
          {descriptions.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </>
  );
}

export function MonthlyCardSpending() {
  const t = useCopy();
  const history = useWallet().history;
  const day = useAppStore((state) => state.demoNow);
  const spending = monthlyCardSpending(history, day);
  return (
    <section className="fs-block fs-spend-preview">
      <SectionHeader>This month’s spending</SectionHeader>
      <p className="fs-spend-preview-total">
        <AmountText value={spending.total} />
      </p>
      <SpendingChart {...spending} />
      <Link to="/app/payments/breakdown">{t("See breakdown")}</Link>
    </section>
  );
}
