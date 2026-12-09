import { Question as HelpCircle } from "@phosphor-icons/react/dist/csr/Question";
import { Button, Money, Sheet } from "@/components/foundation/primitives";
import { TrustRows } from "@/components/foundation/trust-rows";
import { useCopy } from "@/i18n/language";

export function AppHelp({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const t = useCopy();
  return (
    <Sheet
      title="Help"
      defaultOpen={defaultOpen}
      description="Prototype with illustrative data. Not an offer of financial services."
      trigger={
        <Button variant="text" className="tr-app-help" aria-label={t("Help")}>
          <HelpCircle aria-hidden="true" />
          <span className="tr-help-label">{t("Help")}</span>
        </Button>
      }
    >
      <div className="tr-faq-list">
        <details className="tr-faq-item">
          <summary className="tr-help-topic">{t("How the plan is calculated")}</summary>
          <p className="tr-caption-secondary">
            {t(
              "The plan covers Bills and Home first, then adds to Safety until you have three months of essentials. Grow uses money left after essentials and safety. You can choose how much to keep left to spend.",
            )}
          </p>
        </details>
        <details className="tr-faq-item">
          <summary className="tr-help-topic">{t("What each fee means")}</summary>
          <ul className="tr-bullets">
            <li>
              {t("The plan fee is")} <Money amount={0} />.
            </li>
            <li>
              {t("Currency conversion costs 0.25% of the amount you convert in this prototype.")}
            </li>
            <li>{t("The fund costs 0.20% a year in this prototype.")}</li>
          </ul>
        </details>
        <details className="tr-faq-item">
          <summary className="tr-help-topic">{t("Is my money safe?")}</summary>
          <TrustRows />
        </details>
        <details className="tr-faq-item">
          <summary className="tr-help-topic">{t("Contact us")}</summary>
          <p className="tr-caption-secondary">
            {t("Chat and phone support details are published at launch.")}
          </p>
        </details>
      </div>
    </Sheet>
  );
}
