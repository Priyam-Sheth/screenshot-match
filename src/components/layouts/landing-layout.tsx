import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Button, SkipLink } from "@/components/foundation/primitives";
export function Wordmark() {
  return (
    <span className="tr-wordmark" aria-label="Trade Republic">
      <span>TRADE</span>
      <span>REPUBLIC</span>
    </span>
  );
}
export function LandingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="tr-landing">
      <SkipLink />
      <div className="tr-risk">Prototype with demo data. Not an offer of financial services.</div>
      <header className="tr-landing-header">
        <Button asChild variant="text">
          <Link to="/" aria-label="Trade Republic home">
            <Wordmark />
          </Link>
        </Button>
        <nav aria-label="Main">
          <Button asChild variant="secondary">
            <Link to="/app">Payday plan</Link>
          </Button>
        </nav>
      </header>
      <main id="main-content" tabIndex={-1} className="tr-landing-main">
        {children}
      </main>
      <footer className="tr-landing-footer">Trade Republic UAE</footer>
    </div>
  );
}
