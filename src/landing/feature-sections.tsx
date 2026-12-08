import type { ReactNode } from "react";
import { ArrowDown } from "@phosphor-icons/react/dist/csr/ArrowDown";
import { AppLink } from "./header";
import { research, type LandingLocale } from "./copy";
import { featureDetails, features } from "./features-copy";
import {
  GrowMedia,
  HeroMedia,
  PlanMedia,
  ProblemMedia,
  SpendMedia,
  TrustMedia,
} from "./feature-media";
import { PlanBuilder } from "./plan-builder";
import { useVisible } from "./motion";
import "./features.css";
import "./feature-motion.css";
import "./problem.css";

type FeatureKey = keyof typeof features.en;
const sourceLinks: readonly string[] = [research.remittances, research.cash];

export function FeatureTitle({
  id,
  lines,
  primary = false,
}: {
  id: string;
  lines: readonly [string, string];
  primary?: boolean;
}) {
  const Heading = primary ? "h1" : "h2";
  const [titleRef, near] = useVisible<HTMLHeadingElement>({ once: true });
  return (
    <Heading id={id} ref={titleRef} className="landing-feature-title" data-entered={near}>
      <span>{lines[0]}</span> <span>{lines[1]}</span>
    </Heading>
  );
}

function FeatureSection({
  locale,
  feature,
  id,
  dark,
  mediaFirst,
  media,
  action,
  note,
  children,
}: {
  locale: LandingLocale;
  feature: FeatureKey;
  id: string;
  dark?: boolean;
  mediaFirst?: boolean;
  media: ReactNode;
  action?: ReactNode;
  note?: ReactNode;
  children?: ReactNode;
}) {
  const text = features[locale][feature];
  const details = featureDetails[locale];
  const titleId = feature === "hero" ? "landing-title" : `${id}-title`;
  const [mediaRef, mediaVisible] = useVisible<HTMLDivElement>({ once: true });
  return (
    <section
      id={id}
      className={`landing-feature${dark ? " landing-dark" : ""}`}
      data-feature={feature}
      data-media-first={Boolean(mediaFirst)}
      data-landing-theme
      data-theme={dark ? "dark" : "light"}
      aria-labelledby={titleId}
    >
      <div className="landing-wrap landing-feature-layout">
        <div className="landing-feature-copy">
          <FeatureTitle id={titleId} lines={text.title} primary={feature === "hero"} />
          <ul className="landing-feature-lines">
            {text.lines.map(([lead, continuation], index) => (
              <li key={lead}>
                <p>
                  <strong>{lead}</strong> {continuation}
                </p>
                {feature === "problem" && sourceLinks[index] && (
                  <a className="landing-source" href={sourceLinks[index]}>
                    {details.sources[index]}
                  </a>
                )}
              </li>
            ))}
          </ul>
          {note}
          {action && <div className="landing-feature-action">{action}</div>}
        </div>
        <div className="landing-feature-media" ref={mediaRef} data-entered={mediaVisible}>
          {media}
        </div>
      </div>
      {children}
    </section>
  );
}

export function FeatureSections({
  locale,
  heroMedia,
}: {
  locale: LandingLocale;
  heroMedia?: string | undefined;
}) {
  const detail = featureDetails[locale];
  return (
    <>
      <FeatureSection
        locale={locale}
        feature="hero"
        id="landing-hero"
        mediaFirst
        media={<HeroMedia locale={locale} film={heroMedia} />}
        action={<AppLink locale={locale} />}
      />
      <FeatureSection
        locale={locale}
        feature="problem"
        id="your-month"
        dark
        media={<ProblemMedia locale={locale} />}
      />
      <FeatureSection
        locale={locale}
        feature="plan"
        id="how-it-works"
        mediaFirst
        media={<PlanMedia locale={locale} />}
        action={
          <a className="landing-pill" href="#try-your-month">
            {detail.see}
            <ArrowDown size={18} aria-hidden="true" />
          </a>
        }
      >
        <div className="landing-wrap">
          <PlanBuilder locale={locale} />
        </div>
      </FeatureSection>
      <FeatureSection
        locale={locale}
        feature="spend"
        id="send-and-spend"
        dark
        media={<SpendMedia locale={locale} />}
      />
      <FeatureSection
        locale={locale}
        feature="grow"
        id="grow"
        mediaFirst
        media={<GrowMedia locale={locale} />}
        note={<p className="landing-feature-note">{detail.home}</p>}
      />
      <FeatureSection
        locale={locale}
        feature="trust"
        id="made-for-the-uae"
        dark
        media={<TrustMedia locale={locale} />}
        note={
          <p className="landing-feature-note">
            <a href="https://uaecma.gov.ae/en/open-data/licensed-companies">{detail.licence}</a> ·{" "}
            {detail.custody} · {detail.limits}
          </p>
        }
      />
    </>
  );
}
