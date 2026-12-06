import type { ReactNode } from "react";
import { ArrowLeft } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/foundation/primitives";
import { AppHelp } from "./app-help";

export function AppShell({
  title,
  children,
  helpOpen,
}: {
  title: ReactNode;
  children: ReactNode;
  story?: "arjun" | "farah";
  helpOpen?: boolean;
}) {
  return (
    <main className="fs-page">
      <header className="fs-nav">
        <Button asChild size="icon" variant="text">
          <Link to="/app/home" aria-label="Home">
            <ArrowLeft aria-hidden="true" />
          </Link>
        </Button>
        <span className="fs-nav-compact">{title}</span>
        <AppHelp defaultOpen={helpOpen ?? false} />
      </header>
      {children}
    </main>
  );
}
