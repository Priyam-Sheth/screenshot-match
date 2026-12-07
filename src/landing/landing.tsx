import { landingCopy, type LandingLocale } from "./copy";
import "./landing.css";

export function Landing({ locale }: { locale: LandingLocale }) {
  const copy = landingCopy[locale];
  return (
    <div className="landing" lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
      <a className="landing-skip" href="#landing-content">
        {copy.skip}
      </a>
      <header className="landing-header">
        <div className="landing-wrap landing-header-inner">
          <a
            className="landing-wordmark"
            href={locale === "ar" ? "/ar" : "/"}
            aria-label={copy.home}
          >
            <span lang="en" dir="ltr">
              TRADE REPUBLIC
            </span>
          </a>
          <div className="landing-header-actions">
            <a
              href={locale === "ar" ? "/" : "/ar"}
              lang={locale === "ar" ? "en" : "ar"}
              hrefLang={locale === "ar" ? "en" : "ar"}
            >
              {locale === "ar" ? "EN" : "عربي"}
            </a>
            <a className="landing-pill" href="/app">
              {copy.open}
            </a>
          </div>
        </div>
      </header>
      <main id="landing-content" tabIndex={-1}>
        <section className="landing-hero landing-dark" aria-labelledby="landing-title">
          <div className="landing-wrap landing-grid">
            <div className="landing-hero-copy">
              <p className="landing-eyebrow">{copy.eyebrow}</p>
              <h1 id="landing-title">
                <span>{copy.headline[0]}</span>
                <span>{copy.headline[1]}</span>
                <span>
                  {copy.headline[2]} {copy.words[0]}.
                </span>
              </h1>
              <p className="landing-lead">{copy.lead}</p>
              <a className="landing-pill" href="/app">
                {copy.open}
              </a>
            </div>
          </div>
        </section>
      </main>
      <footer className="landing-footer">
        <div className="landing-wrap">
          <p>{copy.prototype}</p>
        </div>
      </footer>
    </div>
  );
}
