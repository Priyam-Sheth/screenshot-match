import { landingCopy, type LandingLocale } from "./copy";
import { LandingHeader } from "./header";
import { FeatureSections } from "./feature-sections";
import { CloseLanding, LandingFooter } from "./closing";
import { LaunchExperience } from "./launch";
import "./landing.css";

export function Landing({ locale, heroMedia }: { locale: LandingLocale; heroMedia?: string }) {
  const copy = landingCopy[locale];
  return (
    <div className="landing" lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
      <a className="landing-skip" href="#landing-content">
        {copy.skip}
      </a>
      <LaunchExperience locale={locale}>
        <LandingHeader locale={locale} />
        <main id="landing-content" tabIndex={-1}>
          <FeatureSections locale={locale} heroMedia={heroMedia} />
          <CloseLanding locale={locale} />
        </main>
        <LandingFooter locale={locale} />
      </LaunchExperience>
    </div>
  );
}
