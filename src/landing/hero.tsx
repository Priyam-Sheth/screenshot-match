import { ArrowDown } from "@phosphor-icons/react/dist/csr/ArrowDown";
import { useEffect, useRef } from "react";
import dusk from "@/assets/landing/dubai-dusk.webp";
import { initialPlan } from "@/data/app-demo";
import { scenarios } from "@/data/scenarios";
import { AppLink } from "./header";
import { Headline } from "./kinetics";
import { HeroPhone } from "./phone";
import { useActiveLoop, useLandingReducedMotion, useVisible } from "./motion";
import { landingCopy, type LandingLocale } from "./copy";
import { Photograph } from "./photograph";
import { productCapture } from "./product-photos";
import "./hero.css";

const salary = scenarios.arjun.salary;
const { bills, family, safety, grow } = initialPlan("arjun");
const values = [bills, family, safety, grow, salary - bills - family - safety - grow];

export function Hero({ locale, heroMedia }: { locale: LandingLocale; heroMedia?: string }) {
  const copy = landingCopy[locale];
  return (
    <section
      id="landing-hero"
      className="landing-hero landing-dark"
      data-landing-theme
      data-theme="dark"
      aria-labelledby="landing-title"
    >
      <img
        className="landing-hero-light"
        src={dusk}
        width={1120}
        height={630}
        fetchPriority="high"
        alt=""
      />
      <div className="landing-wrap landing-grid">
        <div className="landing-hero-copy">
          <p className="landing-eyebrow">{copy.eyebrow}</p>
          <Headline id="landing-title" lines={copy.headline} words={copy.words} />
          <p className="landing-lead">{copy.lead}</p>
          <div className="landing-hero-actions">
            <AppLink locale={locale} />
            <a className="landing-text-link" href="#try-your-month">
              {copy.see}
              <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>
          <ul className="landing-hero-trust">
            <li>
              {copy.trust[0]} <small>{copy.pass}</small>
            </li>
            <li>{copy.trust[1]}</li>
            <li>{copy.trust[2]}</li>
          </ul>
        </div>
        <div className="landing-hero-product">
          {heroMedia ? (
            <HeroFilm locale={locale} src={heroMedia} />
          ) : (
            <Photograph
              slot="hero-person"
              alt={
                locale === "en"
                  ? "A man checking his phone at a Dubai café"
                  : "رجل يتفقّد هاتفه في مقهى بدبي"
              }
              priority
              overlay={
                <div className="landing-photo-inset" aria-hidden="true">
                  <img src={productCapture(locale, "preview")} width={390} height={844} alt="" />
                </div>
              }
            />
          )}
        </div>
      </div>
    </section>
  );
}

function HeroFilm({ locale, src }: { locale: LandingLocale; src: string }) {
  const [ref, visible] = useVisible<HTMLDivElement>();
  const video = useRef<HTMLVideoElement>(null);
  const reduced = useLandingReducedMotion();
  const playing = useActiveLoop(visible, reduced);
  useEffect(() => {
    if (playing) void video.current?.play().catch(() => undefined);
    else video.current?.pause();
  }, [playing]);
  if (reduced) return <HeroPhone locale={locale} salary={salary} values={values} />;
  return (
    <div ref={ref}>
      <video
        ref={video}
        className="landing-hero-film"
        width={720}
        height={880}
        src={src}
        muted
        playsInline
        loop
        preload="none"
        aria-label={locale === "en" ? "Payday plan preview" : "عرض لخطة يوم الراتب"}
      />
    </div>
  );
}
