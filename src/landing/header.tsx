import { ArrowUpRight } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import { List as Menu } from "@phosphor-icons/react/dist/csr/List";
import { X } from "@phosphor-icons/react/dist/csr/X";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { landingCopy, navigation, sectionIds, type LandingLocale } from "./copy";

const riskDismissal = "tr-uae-landing-risk-dismissed";

export function oppositeLanguage(locale: LandingLocale, hash: string) {
  const isSection = /^#[a-z][a-z\d-]*$/.test(hash);
  return (locale === "en" ? "/ar" : "/") + (isSection ? hash : "");
}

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
      currentSection && currentSection !== "landing-hero" ? "#" + currentSection : location.hash,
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
  children?: React.ReactNode;
}) {
  return (
    <a className={className} href={`/app?lang=${locale}`} data-app-launch>
      {children ?? landingCopy[locale].open}
    </a>
  );
}

export function LandingHeader({ locale }: { locale: LandingLocale }) {
  const copy = landingCopy[locale];
  const [dismissed, setDismissed] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [section, setSection] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    try {
      setDismissed(localStorage.getItem(riskDismissal) === "true");
    } catch {
      /* use the current visit */
    }
    let lastY = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const beyondHero =
        (document.getElementById("landing-hero")?.getBoundingClientRect().bottom ?? 0) < 70;
      setScrolled(beyondHero);
      if (Math.abs(y - lastY) > 4 || y < 72) {
        setHidden(y > 160 && y > lastY && !dialog.current?.open);
        lastY = y;
      }
      const inView = [...navigation].reverse().find(([id]) => {
        const node = document.getElementById(id);
        return node && node.getBoundingClientRect().top <= window.innerHeight * 0.4;
      });
      setSection(inView?.[0] ?? "");
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  function dismissRisk() {
    setDismissed(true);
    try {
      localStorage.setItem(riskDismissal, "true");
    } catch {
      /* use the current visit */
    }
  }

  function links(mobile = false) {
    return navigation.map(([id, en, ar]) => (
      <a
        key={id}
        href={`#${id}`}
        aria-current={section === id ? "location" : undefined}
        onClick={mobile ? () => dialog.current?.close() : undefined}
      >
        {locale === "en" ? en : ar}
      </a>
    ));
  }

  return (
    <>
      {!dismissed && (
        <div className="landing-risk">
          <div className="landing-wrap">
            <p>
              {copy.risk}{" "}
              <a href="#fees">
                {copy.risks}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </p>
            <button
              type="button"
              className="landing-icon"
              aria-label={copy.close}
              onClick={dismissRisk}
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}
      <header
        className="landing-header"
        data-scrolled={scrolled}
        data-hidden={hidden}
        data-section={section}
      >
        <div className="landing-wrap landing-header-inner">
          <a
            className="landing-wordmark"
            href={locale === "ar" ? "/ar" : "/"}
            aria-label={copy.home}
          >
            <img src="/logos/trade-republic.png" width={140} height={14} alt="" />
          </a>
          <nav className="landing-nav" aria-label={copy.main}>
            {links()}
          </nav>
          <div className="landing-header-actions">
            <div className="landing-desktop-actions">
              <LanguageSwitch locale={locale} />
              <a href={`/app?lang=${locale}&login=true`}>{copy.login}</a>
            </div>
            <AppLink locale={locale} />
            <button
              type="button"
              className="landing-icon landing-menu"
              aria-label={copy.menu}
              aria-haspopup="dialog"
              onClick={() => dialog.current?.showModal()}
            >
              <Menu size={22} />
            </button>
          </div>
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
              <X size={22} />
            </button>
            <nav aria-label={copy.main}>{links(true)}</nav>
            <div className="landing-dialog-actions">
              <LanguageSwitch locale={locale} />
              <a href={`/app?lang=${locale}&login=true`}>{copy.login}</a>
            </div>
          </div>
        </dialog>
      </header>
    </>
  );
}
