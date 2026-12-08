import type { ReactNode } from "react";
import { CardFront } from "@/components/foundation/card-front";
import { goldPrice } from "@/lib/gold";
import { scenarios } from "@/data/scenarios";
import type { LandingLocale } from "./copy";
import { featureDetails } from "./features-copy";
import { LandingMoney } from "./money";
import { Photograph } from "./photograph";
import { photoCredits, teamPhoto } from "./photography";
import { displayMatrix, photoDisplays } from "./photo-matrix";
import { productCapture, type ProductCapture } from "./product-photos";

type DisplaySlot = keyof typeof photoDisplays;

function PhotographedDisplay({
  slot,
  width = 390,
  height = 844,
  children,
}: {
  slot: DisplaySlot;
  width?: number;
  height?: number;
  children: ReactNode;
}) {
  const [photoWidth, photoHeight] = photoCredits[slot].size;
  return (
    <svg
      className="landing-photo-display"
      viewBox={`0 0 ${photoWidth} ${photoHeight}`}
      aria-hidden="true"
    >
      <foreignObject width={photoWidth} height={photoHeight}>
        <div
          className="landing-photo-projection"
          style={{ width, height, transform: displayMatrix(photoDisplays[slot], width, height) }}
        >
          {children}
        </div>
      </foreignObject>
    </svg>
  );
}

function Capture({
  locale,
  state,
  priority,
}: {
  locale: LandingLocale;
  state: ProductCapture;
  priority?: boolean;
}) {
  return (
    <img
      className="landing-capture"
      src={productCapture(locale, state)}
      width={390}
      height={844}
      alt=""
      loading={priority ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

export function HeroMedia({ locale, film }: { locale: LandingLocale; film?: string | undefined }) {
  const text = featureDetails[locale];
  return (
    <Photograph
      slot="hero-person"
      alt={text.photo.hero}
      priority
      overlay={
        <>
          {film && (
            <video className="landing-hero-film" src={film} muted playsInline loop preload="none" />
          )}
          <div className="landing-photo-inset landing-hero-capture" aria-hidden="true">
            <Capture locale={locale} state="preview" priority />
          </div>
          <div className="landing-photo-ticket landing-salary-ticket" aria-hidden="true">
            <span>{text.salary}</span>
            <strong>
              <LandingMoney locale={locale} value={scenarios.arjun.salary} />
            </strong>
          </div>
        </>
      }
    />
  );
}

const months = Array.from({ length: 12 }, (_, index) => index + 1);
const rentMonths = new Set([1, 4, 7, 10]);
const schoolMonths = new Set([1, 4, 9]);

export function ProblemMedia({ locale }: { locale: LandingLocale }) {
  const { dates, photo } = featureDetails[locale];
  const calendar = (
    <div className="landing-calendar" role="img" aria-label={dates.join(", ")}>
      <ul className="sr-only">
        {dates.map((label) => (
          <li key={label}>{label}</li>
        ))}
      </ul>
      <div className="landing-calendar-ticks" aria-hidden="true">
        {months.map((month) => (
          <span
            key={month}
            className="landing-calendar-tick"
            data-rent={rentMonths.has(month)}
            data-school={schoolMonths.has(month)}
            data-eid={month === 3}
          >
            <bdi>{month}</bdi>
            <i />
            <i />
            <i />
          </span>
        ))}
      </div>
      <ul className="landing-calendar-legend" aria-hidden="true">
        {dates.map((label) => (
          <li key={label}>{label}</li>
        ))}
      </ul>
    </div>
  );
  return <Photograph slot="dubai-street" alt={photo.problem} overlay={calendar} />;
}

export function PlanMedia({ locale }: { locale: LandingLocale }) {
  const text = featureDetails[locale];
  return (
    <Photograph
      slot="plan-hands"
      alt={text.photo.plan}
      overlay={
        <>
          {teamPhoto("plan-hands") && (
            <div className="landing-photo-inset" aria-hidden="true">
              <Capture locale={locale} state="preview" />
            </div>
          )}
          <div className="landing-photo-ticket landing-rent-ticket" aria-hidden="true">
            <span>{text.rent}</span>
            <strong>{text.covered}</strong>
          </div>
          <div className="landing-photo-ticket landing-fee-ticket" aria-hidden="true">
            <span>{text.fee}</span>
            <strong>
              <LandingMoney locale={locale} value={827} />
            </strong>
          </div>
        </>
      }
    >
      <PhotographedDisplay slot="plan-hands">
        <Capture locale={locale} state="preview" />
      </PhotographedDisplay>
    </Photograph>
  );
}

function PaymentCard({ appearance }: { appearance: "Black" | "Desert Gold" | "Pearl" }) {
  return (
    <div className="landing-card-render" data-finish={appearance}>
      <CardFront appearance={appearance} lazy />
    </div>
  );
}

export function SpendMedia({ locale }: { locale: LandingLocale }) {
  const replacement = teamPhoto("send-hands");
  const fan = (
    <div className="landing-spending-cards" aria-hidden="true">
      <PaymentCard appearance="Black" />
      <PaymentCard appearance="Pearl" />
      {replacement && <PaymentCard appearance="Desert Gold" />}
    </div>
  );
  return (
    <Photograph
      slot="send-hands"
      alt={featureDetails[locale].photo.spend}
      overlay={replacement ? fan : undefined}
    >
      {fan}
      <PhotographedDisplay slot="send-hands" width={400} height={252}>
        <PaymentCard appearance="Desert Gold" />
      </PhotographedDisplay>
    </Photograph>
  );
}

export function GrowMedia({ locale }: { locale: LandingLocale }) {
  const text = featureDetails[locale];
  return (
    <Photograph
      slot="grow-hands"
      alt={text.photo.grow}
      overlay={
        <>
          {teamPhoto("grow-hands") && (
            <div className="landing-photo-inset" aria-hidden="true">
              <Capture locale={locale} state="invest" />
            </div>
          )}
          <div className="landing-photo-ticket landing-gold-ticket" aria-hidden="true">
            <span>{text.gram}</span>
            <strong>
              <LandingMoney locale={locale} value={goldPrice} decimals />
            </strong>
          </div>
        </>
      }
    >
      <PhotographedDisplay slot="grow-hands">
        <Capture locale={locale} state="invest" />
      </PhotographedDisplay>
    </Photograph>
  );
}

export function TrustMedia({ locale }: { locale: LandingLocale }) {
  return (
    <Photograph
      slot="trust-person"
      alt={featureDetails[locale].photo.trust}
      overlay={
        <div className="landing-photo-inset landing-trust-capture" aria-hidden="true">
          <Capture locale={locale} state="home" />
        </div>
      }
    />
  );
}
