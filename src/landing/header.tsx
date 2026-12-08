import { CaretRight } from "@phosphor-icons/react/dist/csr/CaretRight";
import { List as Menu } from "@phosphor-icons/react/dist/csr/List";
import { X } from "@phosphor-icons/react/dist/csr/X";
import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { landingCopy, navigation, oppositeLanguage, sectionIds, type LandingLocale } from "./copy";
import { useMedia } from "./motion";
import "./header.css";

const QRCode = lazy(() => import("./qr"));
const desktopQuery = "(min-width: 64rem)";

export function LanguageSwitch({ locale }: { locale: LandingLocale }) {
  const other = locale === "ar" ? "en" : "ar";
  const [hash, setHash] = useState("");
  useEffect(() => {
    const update = () => setHash(location.hash);
    update();
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  function preserveSection(event: MouseEvent<HTMLAnchorElement>) {
    const readingLine = Math.min(120, window.innerHeight * 0.25);
    const currentSection = [...sectionIds].reverse().find((id) => {
      const box = document.getElementById(id)?.getBoundingClientRect();
      return box && box.top <= readingLine;
    });
    event.currentTarget.href = oppositeLanguage(
      locale,
      location.hash ||
        (currentSection && currentSection !== "landing-hero" ? "#" + currentSection : ""),
    );
  }
  return (
    <a
      className="landing-language"
      href={oppositeLanguage(locale, hash)}
      onClick={preserveSection}
      lang={other}
      hrefLang={other}
    >
      {other === "en" ? "EN" : "عربي"}
    </a>
  );
}

export function AppLink({
  locale,
  className = "landing-pill",
  children,
}: {
  locale: LandingLocale;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <a className={className} href={`/app?lang=${locale}`} data-app-launch>
      {children ?? landingCopy[locale].open}
    </a>
  );
}

function DesktopQr({ locale }: { locale: LandingLocale }) {
  const desktop = useMedia(desktopQuery);
  const [origin, setOrigin] = useState("");
  useEffect(() => {
    if (desktop) setOrigin(location.origin);
  }, [desktop]);
  return (
    <AppLink locale={locale} className="landing-sticky-qr">
      <span>{landingCopy[locale].getApp}</span>
      <span className="landing-sticky-qr-code" aria-hidden="true">
        {desktop && origin && (
          <Suspense fallback={null}>
            <QRCode href={`${origin}/app?lang=${locale}`} />
          </Suspense>
        )}
      </span>
    </AppLink>
  );
}

export function LandingHeader({ locale }: { locale: LandingLocale }) {
  const copy = landingCopy[locale];
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [pastHero, setPastHero] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const panels = Array.from(document.querySelectorAll<HTMLElement>("[data-landing-theme]"));
    const hero = document.getElementById("landing-hero");
    let observer: IntersectionObserver | undefined;
    const line = () => Math.min(46, Math.floor(window.innerHeight / 3));
    const update = () => {
      const y = line();
      const panel = panels.find((item) => {
        const { top, bottom } = item.getBoundingClientRect();
        return top <= y && bottom > y;
      });
      const current = panel ?? panels[0];
      setTheme(current?.dataset["theme"] === "dark" ? "dark" : "light");
      setPastHero((hero?.getBoundingClientRect().bottom ?? Infinity) <= y);
    };
    const observe = () => {
      observer?.disconnect();
      const top = line();
      const bottom = Math.max(0, window.innerHeight - top - 2);
      observer = new IntersectionObserver(update, { rootMargin: `-${top}px 0px -${bottom}px` });
      for (const panel of panels) observer.observe(panel);
      update();
    };
    const supported = typeof IntersectionObserver === "function";
    if (supported) observe();
    else {
      update();
      window.addEventListener("scroll", update, { passive: true });
    }
    window.addEventListener("resize", supported ? observe : update);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", observe);
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <>
      <div className="landing-risk">
        <a href="#fees">
          <span>
            {copy.risk} {copy.risks}
          </span>
          <CaretRight size={14} aria-hidden="true" />
        </a>
      </div>
      <header className="landing-header" data-theme={theme}>
        <div className="landing-header-inner" dir="ltr">
          <a
            className="landing-wordmark"
            href={locale === "ar" ? "/ar" : "/"}
            aria-label={copy.home}
          >
            <span className="landing-mark" aria-hidden="true">
              <img src="/brand/trade-republic.svg" width={211} height={19} alt="" />
              <img src="/brand/trade-republic.svg" width={211} height={19} alt="" />
            </span>
            <span className="landing-mark-uae" lang="en">
              UAE
            </span>
          </a>
          <div className="landing-desktop-actions">
            <a href={`/app?lang=${locale}&login=true`}>{copy.login}</a>
            <LanguageSwitch locale={locale} />
            <DesktopQr locale={locale} />
          </div>
          <button
            type="button"
            className="landing-icon landing-menu"
            aria-label={copy.menu}
            aria-haspopup="dialog"
            onClick={() => dialog.current?.showModal()}
          >
            <Menu size={24} aria-hidden="true" />
          </button>
        </div>
        <dialog
          ref={dialog}
          className="landing-dialog"
          aria-label={copy.menu}
          onClick={(event) => {
            if (event.target === event.currentTarget) dialog.current?.close();
          }}
        >
          <div className="landing-dialog-inner">
            <button
              type="button"
              className="landing-icon landing-menu-close"
              aria-label={copy.close}
              onClick={() => dialog.current?.close()}
            >
              <X size={22} aria-hidden="true" />
            </button>
            <nav aria-label={copy.main}>
              {navigation.map(([id, en, ar]) => (
                <a key={id} href={`#${id}`} onClick={() => dialog.current?.close()}>
                  {locale === "en" ? en : ar}
                </a>
              ))}
            </nav>
            <div className="landing-dialog-actions">
              <LanguageSwitch locale={locale} />
              <a href={`/app?lang=${locale}&login=true`}>{copy.login}</a>
            </div>
          </div>
        </dialog>
      </header>
      <div className="landing-mobile-app" hidden={!pastHero}>
        <AppLink locale={locale} />
      </div>
    </>
  );
}
