import { Link, useRouter } from "@tanstack/react-router";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Button, SkipLink, VisuallyHidden } from "@/components/foundation/primitives";
import { cn } from "@/lib/utils";
import { LaunchPreview } from "./launch-preview";
import { appSessionKey, useAppStore } from "@/state/store";

const launchKey = "tr-uae-launch-played";
let playedInDocument = false;

export function Wordmark() {
  return <span className="tr-wordmark">TRADE REPUBLIC</span>;
}

function AppQr() {
  const [url, setUrl] = useState("");
  useEffect(() => setUrl(`${window.location.origin}/app`), []);
  return (
    <Link to="/app" className="tr-qr-card">
      <span className="tr-qr-code" aria-hidden="true">
        {url && <QRCodeSVG value={url} size={64} />}
      </span>
      <span>Scan to open the app</span>
      <VisuallyHidden>, or select to open it here</VisuallyHidden>
    </Link>
  );
}

function Planned({ children }: { children: ReactNode }) {
  return (
    <li>
      <span>{children}</span>
      <VisuallyHidden> (coming at launch)</VisuallyHidden>
    </li>
  );
}

export function LandingLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [launching, setLaunching] = useState(false);
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(
    () => () => {
      if (pending.current !== null) clearTimeout(pending.current);
    },
    [],
  );
  const launch = (event: MouseEvent<HTMLDivElement>) => {
    if (
      event.defaultPrevented ||
      event.button ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    if (!(event.target instanceof Element) || !event.target.closest("[data-app-launch]")) return;
    let seen = playedInDocument;
    let reduced = useAppStore.getState().reduceMotion;
    try {
      seen ||= sessionStorage.getItem(launchKey) === "true";
      const saved = sessionStorage.getItem(appSessionKey);
      if (saved) {
        const preferences = JSON.parse(saved) as { state?: { reduceMotion?: boolean } };
        reduced ||= preferences.state?.reduceMotion === true;
      }
    } catch {
      /* use the current document */
    }
    if (seen || launching || reduced || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    event.preventDefault();
    playedInDocument = true;
    try {
      sessionStorage.setItem(launchKey, "true");
    } catch {
      /* use the current document */
    }
    setLaunching(true);
    void router.preloadRoute({ to: "/app/onboarding" });
    pending.current = setTimeout(() => {
      void router.navigate({ to: "/app" });
    }, 1100);
  };
  return (
    <>
      <div
        className="tr-landing"
        data-launching={launching}
        inert={launching}
        onClickCapture={launch}
      >
        <SkipLink />
        <div className="tr-landing-risk">
          <p>
            Investing involves risk. Every fee is shown in AED before you approve.{" "}
            <a href="#faq">Risks and costs</a>
          </p>
        </div>
        <header className={cn("tr-landing-header", scrolled && "tr-glass")}>
          <Link to="/" className="tr-wordmark-link" aria-label="Trade Republic home">
            <Wordmark />
          </Link>
          <nav aria-label="Main" className="tr-landing-nav">
            <Button asChild variant="text">
              <Link to="/app">Log in</Link>
            </Button>
            <Button asChild className="tr-get-app">
              <Link to="/app" data-app-launch>
                Open the app
              </Link>
            </Button>
            <AppQr />
          </nav>
        </header>
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
        <footer className="tr-landing-footer">
          <p className="tr-footer-risk">
            Investing involves risk. The value of your investments can go down as well as up, and
            you may get back less than you put in.
          </p>
          <div className="tr-footer-columns">
            <nav aria-labelledby="footer-products">
              <h2 id="footer-products" className="tr-footer-heading">
                Products
              </h2>
              <ul>
                <li>
                  <Link to="/app">Payday plan</Link>
                </li>
                <Planned>Halal plans</Planned>
                <Planned>Pricing</Planned>
              </ul>
            </nav>
            <nav aria-labelledby="footer-company">
              <h2 id="footer-company" className="tr-footer-heading">
                Company
              </h2>
              <ul>
                <Planned>About</Planned>
                <Planned>Careers</Planned>
                <Planned>Press</Planned>
              </ul>
            </nav>
            <nav aria-labelledby="footer-help">
              <h2 id="footer-help" className="tr-footer-heading">
                Help
              </h2>
              <ul>
                <li>
                  <Link to="/app" search={{ help: true }}>
                    Help centre
                  </Link>
                </li>
                <Planned>Contact</Planned>
                <Planned>Legal</Planned>
              </ul>
            </nav>
          </div>
          <p>United Arab Emirates · English</p>
          <p className="tr-footer-bottom">
            Prototype with demo data. Not an offer of financial services. © 2026 Trade Republic
          </p>
        </footer>
      </div>
      {launching && <LaunchPreview />}
    </>
  );
}
