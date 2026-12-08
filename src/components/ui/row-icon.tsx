import { ArrowDownLeft } from "@phosphor-icons/react/dist/csr/ArrowDownLeft";
import { Bell } from "@phosphor-icons/react/dist/csr/Bell";
import { CalendarCheck } from "@phosphor-icons/react/dist/csr/CalendarCheck";
import { ChartLineUp } from "@phosphor-icons/react/dist/csr/ChartLineUp";
import { Coins } from "@phosphor-icons/react/dist/csr/Coins";
import { CreditCard } from "@phosphor-icons/react/dist/csr/CreditCard";
import { FileText } from "@phosphor-icons/react/dist/csr/FileText";
import { GraduationCap } from "@phosphor-icons/react/dist/csr/GraduationCap";
import { HandHeart } from "@phosphor-icons/react/dist/csr/HandHeart";
import { House } from "@phosphor-icons/react/dist/csr/House";
import { ListBullets } from "@phosphor-icons/react/dist/csr/ListBullets";
import { Moon } from "@phosphor-icons/react/dist/csr/Moon";
import { PaperPlaneTilt } from "@phosphor-icons/react/dist/csr/PaperPlaneTilt";
import { Plant } from "@phosphor-icons/react/dist/csr/Plant";
import { Question } from "@phosphor-icons/react/dist/csr/Question";
import { Receipt } from "@phosphor-icons/react/dist/csr/Receipt";
import { ShieldCheck } from "@phosphor-icons/react/dist/csr/ShieldCheck";
import { UserCircle } from "@phosphor-icons/react/dist/csr/UserCircle";
import { Wallet } from "@phosphor-icons/react/dist/csr/Wallet";
import { RecipientFlag } from "@/components/foundation/recipient-flag";
import { useAppStore, type Notification } from "@/state/store";

const rowIcons: Record<string, typeof House> = {
  "Account currency": Wallet,
  "Account holder": UserCircle,
  "Add money": ArrowDownLeft,
  "Available to spend": Wallet,
  "Big payments": CalendarCheck,
  Bills: Receipt,
  Card: CreditCard,
  "Card settings": CreditCard,
  "Card style": CreditCard,
  "Connected bank": Wallet,
  "Documents and statements": FileText,
  Eid: Moon,
  Gold: Coins,
  Grow: Plant,
  Help: Question,
  Invest: ChartLineUp,
  Investments: ChartLineUp,
  Limits: ShieldCheck,
  Notifications: Bell,
  Payday: CalendarCheck,
  "Personal details": UserCircle,
  Rent: House,
  Safety: ShieldCheck,
  "School fees": GraduationCap,
  Send: PaperPlaneTilt,
  "Send money": PaperPlaneTilt,
  Spend: Wallet,
  Statements: FileText,
  Transactions: Receipt,
  Transfers: PaperPlaneTilt,
  Zakat: HandHeart,
  "Zakat pot": HandHeart,
};

function FamilyIcon() {
  const currency = useAppStore((state) => state.wallets[state.story].recipients[0]?.currency);
  return currency ? <RecipientFlag currency={currency} /> : <PaperPlaneTilt size={20} />;
}

export function RowIcon({ title }: { title?: string | undefined }) {
  const Icon =
    (title && Object.hasOwn(rowIcons, title) ? rowIcons[title] : undefined) ?? ListBullets;
  return (
    <span
      className="fs-row-icon"
      data-accent={title === "Eid" || title === "Gold"}
      aria-hidden="true"
    >
      {title === "Family" ? <FamilyIcon /> : <Icon size={20} />}
    </span>
  );
}

export function NotificationIcon({ item }: { item: Pick<Notification, "id" | "path"> }) {
  const { id, path } = item;
  const Icon = id.includes("salary")
    ? ArrowDownLeft
    : id.startsWith("cleared-")
      ? House
      : id.includes("statement") || path.startsWith("/app/profile/documents")
        ? FileText
        : id.startsWith("card-") || path.startsWith("/app/payments/card")
          ? CreditCard
          : path.startsWith("/app/payday") || id.includes("plan")
            ? CalendarCheck
            : path.startsWith("/app/payments/tracking") ||
                path.startsWith("/app/payments/aani") ||
                id.includes("transfer")
              ? PaperPlaneTilt
              : Bell;
  return <Icon size={20} aria-hidden="true" />;
}
