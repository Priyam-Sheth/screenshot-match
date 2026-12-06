import { Check } from "@phosphor-icons/react/dist/csr/Check";
import { WarningCircle } from "@phosphor-icons/react/dist/csr/WarningCircle";
import { AmountText } from "@/components/ui/app-kit";
import { useCopy } from "@/i18n/language";
import { paymentStatus, type BigPayment } from "@/lib/big-payments";

export function PaymentStatus({ payment, day }: { payment: BigPayment; day: string }) {
  const t = useCopy();
  const status = paymentStatus(payment, day);
  return (
    <span className="fs-payment-status">
      {status.state === "covered" ? (
        <>
          <Check size={16} aria-hidden="true" /> {t("Fully covered")}
        </>
      ) : status.state === "short" ? (
        <>
          <WarningCircle size={16} aria-hidden="true" /> {t("Short by")}{" "}
          <AmountText value={status.remaining} />
        </>
      ) : status.state === "paused" ? (
        t("Paused")
      ) : (
        <>
          {t("On track")} · <AmountText value={status.remaining} /> {t("to go")}
        </>
      )}
    </span>
  );
}
