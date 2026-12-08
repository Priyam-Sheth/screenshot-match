import { Question as HelpCircle } from "@phosphor-icons/react/dist/csr/Question";
import { Button, Money, Sheet } from "@/components/foundation/primitives";
import { TrustRows } from "@/components/foundation/trust-rows";

export function AppHelp({ defaultOpen = false }: { defaultOpen?: boolean }) {
  return (
    <Sheet
      title="Help"
      defaultOpen={defaultOpen}
      description="Prototype with illustrative data. Not an offer of financial services."
      trigger={
        <Button variant="text" className="tr-app-help" aria-label="Help">
          <HelpCircle aria-hidden="true" />
          <span className="tr-help-label">Help</span>
        </Button>
      }
    >
      <div className="tr-faq-list">
        <details className="tr-faq-item">
          <summary className="tr-help-topic">How the plan is calculated</summary>
          <p className="tr-caption-secondary">
            The plan covers Bills and Home first, then adds to Safety until you have three months of
            essentials. Grow uses money left after essentials and safety. You can choose how much to
            keep left to spend.
          </p>
        </details>
        <details className="tr-faq-item">
          <summary className="tr-help-topic">What each fee means</summary>
          <ul className="tr-bullets">
            <li>
              The plan fee is <Money amount={0} />.
            </li>
            <li>Currency conversion costs 0.25% of the amount you convert in this example.</li>
            <li>The example fund costs 0.20% a year. You see this month's share in your plan.</li>
          </ul>
        </details>
        <details className="tr-faq-item">
          <summary className="tr-help-topic">Is my money safe?</summary>
          <TrustRows />
        </details>
        <details className="tr-faq-item">
          <summary className="tr-help-topic">Contact us</summary>
          <p className="tr-caption-secondary">
            Chat and phone support details are published at launch.
          </p>
        </details>
      </div>
    </Sheet>
  );
}
