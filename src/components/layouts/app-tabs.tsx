import { CalendarCheck } from "@phosphor-icons/react/dist/csr/CalendarCheck";
import { ChartLineUp } from "@phosphor-icons/react/dist/csr/ChartLineUp";
import { CreditCard } from "@phosphor-icons/react/dist/csr/CreditCard";
import { House } from "@phosphor-icons/react/dist/csr/House";
import { UserCircle } from "@phosphor-icons/react/dist/csr/UserCircle";
import { Link } from "@tanstack/react-router";
import { useCopy } from "@/i18n/language";

const tabs = [
  { label: "Home", to: "/app/home", icon: House },
  { label: "Invest", to: "/app/invest", icon: ChartLineUp },
  { label: "Payday", to: "/app/payday", icon: CalendarCheck },
  { label: "Payments", to: "/app/payments", icon: CreditCard },
  { label: "Profile", to: "/app/profile", icon: UserCircle },
] as const;
export function TabBar({ path }: { path: string }) {
  const t = useCopy();
  return (
    <nav className="fs-tabs" aria-label={t("App tabs")}>
      {tabs.map(({ label, to, icon: Icon }) => {
        const active =
          path === to ||
          path.startsWith(to + "/") ||
          (label === "Payday" && /^\/app\/(arjun|farah)\//.test(path)) ||
          (label === "Profile" && path.startsWith("/app/settings")) ||
          (label === "Payments" && path === "/app/activity");
        return (
          <Link to={to} key={label} aria-current={active ? "page" : undefined}>
            <Icon size={24} weight={active ? "fill" : "regular"} aria-hidden="true" />
            <span>{t(label)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
