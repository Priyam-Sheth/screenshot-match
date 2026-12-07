import { landingCopy, type LandingLocale } from "./copy";
import { LandingHeader } from "./header";
import { Hero } from "./hero";
import { Invest } from "./invest";
import { Fees } from "./fees";
import { Problem } from "./problem";
import { PaydayStory } from "./story";
import { UAEFeatures } from "./uae";
import "./landing.css";

export function Landing({ locale }: { locale: LandingLocale }) {
  const copy = landingCopy[locale];
  return (
    <div className="landing" lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
      <a className="landing-skip" href="#landing-content">
        {copy.skip}
      </a>
      <LandingHeader locale={locale} />
      <main id="landing-content" tabIndex={-1}>
        <Hero locale={locale} />
        <Problem locale={locale} />
        <PaydayStory locale={locale} />
        <UAEFeatures locale={locale} />
        <Invest locale={locale} />
        <Fees locale={locale} />
      </main>
      <footer className="landing-footer">
        <div className="landing-wrap">
          <p>{copy.prototype}</p>
        </div>
      </footer>
    </div>
  );
}
