import { CalendarCheck, ChartLineUp, CreditCard, House, UserCircle } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";

const tabs = [
  { label: "Home", to: "/app/home", icon: House },
  { label: "Invest", to: "/app/invest", icon: ChartLineUp },
  { label: "Payday", to: "/app/payday", icon: CalendarCheck },
  { label: "Payments", to: "/app/payments", icon: CreditCard },
  { label: "Profile", to: "/app/profile", icon: UserCircle },
] as const;
export function TabBar({ path }: { path: string }) {
  return (
    <nav className="fs-tabs" aria-label="App tabs">
      {tabs.map(({ label, to, icon: Icon }) => {
        const active = path === to || path.startsWith(to + "/") ||
          (label === "Payday" && /^\/app\/(arjun|farah)\//.test(path)) ||
          (label === "Profile" && path.startsWith("/app/settings")) ||
          (label === "Payments" && path === "/app/activity");
        return <Link to={to} key={label} aria-current={active ? "page" : undefined}>
          <Icon size={24} weight={active ? "fill" : "regular"} aria-hidden="true" /><span>{label}</span>
        </Link>;
      })}
    </nav>
  );
}
