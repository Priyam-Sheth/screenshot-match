import type { ReactNode } from "react";
import { Bank as Landmark } from "@phosphor-icons/react/dist/csr/Bank";
import { PhoneDisconnect as PhoneOff } from "@phosphor-icons/react/dist/csr/PhoneDisconnect";
import { Receipt } from "@phosphor-icons/react/dist/csr/Receipt";
import { ShieldCheck } from "@phosphor-icons/react/dist/csr/ShieldCheck";
import { useCopy } from "@/i18n/language";

const trustLines = [
  {
    icon: ShieldCheck,
    lead: "Look us up on the CMA register.",
    rest: "Licence details are published at launch.",
  },
  {
    icon: Landmark,
    lead: "Your investments are held in your name by a custodian bank,",
    rest: "separate from Trade Republic's own money.",
  },
  {
    icon: PhoneOff,
    lead: "We will never call or message you to ask for a transfer.",
    rest: "If someone does, it isn't us.",
  },
  {
    icon: Receipt,
    lead: "Every fee in AED before every approval.",
    rest: "No currency surprises.",
  },
] as const;

export const trustCopy = trustLines.map(({ lead, rest }) => `**${lead}** ${rest}`);

export function TrustRows({ registerAction }: { registerAction?: ReactNode }) {
  const t = useCopy();
  return (
    <ul className="tr-trust-list">
      {trustLines.map(({ icon: Icon, lead, rest }, index) => (
        <li key={lead}>
          <Icon className="tr-icon" aria-hidden="true" />
          <div>
            <p className="tr-trust-copy">
              <strong>{t(lead)}</strong> {t(rest)}
            </p>
            {index === 0 && registerAction}
          </div>
        </li>
      ))}
    </ul>
  );
}
