import { Link, useLocation } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ArrowLeft, HelpCircle, House, LayoutGrid, List, Settings } from "lucide-react";
import { Button, GlassBar, Sheet, SkipLink } from "@/components/foundation/primitives";
import { PhoneFrame } from "./phone-frame";
const tabs = [
  { to: "/app/home", label: "Home", icon: House },
  { to: "/app/arjun/proposal", label: "Plan", icon: LayoutGrid },
  { to: "/app/activity", label: "Activity", icon: List },
  { to: "/app/settings", label: "Settings", icon: Settings },
] as const;
export function AppShell({
  title,
  children,
  story = "arjun",
  helpOpen = false,
}: {
  helpOpen?: boolean;
  title: string;
  children: ReactNode;
  story?: "arjun" | "farah";
}) {
  const pathname = useLocation({ select: (location) => location.pathname });
  const firstScreen = pathname === "/app" || pathname === "/app/";
  return (
    <PhoneFrame>
      <div className="tr-app-shell">
        <SkipLink />
        <header className="tr-app-topbar">
          <Button asChild variant="text" size="icon">
            <Link to={firstScreen ? "/" : "/app"} aria-label="Back">
              <ArrowLeft aria-hidden="true" />
            </Link>
          </Button>
          <span className="tr-app-topbar-title">{title}</span>
          <Sheet
            title="Help"
            defaultOpen={helpOpen}
            description="Prototype with demo data. Not an offer of financial services."
            trigger={
              <Button variant="text" className="tr-app-help" aria-label="Help">
                <HelpCircle aria-hidden="true" />
                <span className="tr-help-label">Help</span>
              </Button>
            }
          />
        </header>
        {firstScreen && (
          <div className="tr-risk">
            Prototype with demo data. Not an offer of financial services.
          </div>
        )}
        <main id="main-content" tabIndex={-1} className="tr-app-main">
          {children}
        </main>
        <GlassBar>
          <nav className="tr-app-tabs" aria-label="App">
            {tabs.map((tab) => {
              const active =
                tab.label === "Plan"
                  ? /\/(proposal|review|shadow|approve|starter)$/.test(pathname)
                  : tab.to === "/app/settings"
                    ? pathname.startsWith(tab.to)
                    : pathname === tab.to;
              const Icon = tab.icon;
              return tab.label === "Plan" ? (
                <Link
                  key={tab.label}
                  to="/app/$story/proposal"
                  params={{ story }}
                  className="tr-app-tab"
                  aria-current={active ? "page" : undefined}
                >
                  <Icon className="tr-icon" aria-hidden="true" />
                  <span>{tab.label}</span>
                </Link>
              ) : (
                <Link
                  key={tab.label}
                  to={tab.to}
                  className="tr-app-tab"
                  aria-current={active ? "page" : undefined}
                >
                  <Icon className="tr-icon" aria-hidden="true" />
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </nav>
        </GlassBar>
      </div>
    </PhoneFrame>
  );
}
