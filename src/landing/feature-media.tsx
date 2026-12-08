import { useEffect, useRef, useState, type ReactNode } from "react";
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
import { PlanRing } from "./plan-ring";
import {
  resetTilt,
  tilt,
  useActiveLoop,
  useLandingReducedMotion,
  useViewportCenter,
  useVisible,
} from "./motion";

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
  onLoad,
}: {
  locale: LandingLocale;
  state: ProductCapture;
  priority?: boolean;
  onLoad?: () => void;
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
      onLoad={onLoad}
    />
  );
}

type Screen = readonly [LandingLocale, ProductCapture];

function ScreenSequence({
  first,
  second,
  interval = 4500,
  settleOnSecond = true,
  priority = false,
  children,
}: {
  first: Screen;
  second: Screen;
  interval?: number;
  settleOnSecond?: boolean;
  priority?: boolean;
  children?: ReactNode;
}) {
  const [ref, visible] = useVisible<HTMLDivElement>();
  const [nearRef, near] = useVisible<HTMLDivElement>({ rootMargin: "160px", once: true });
  const reduced = useLandingReducedMotion();
  const active = useActiveLoop(visible, reduced);
  const [loaded, setLoaded] = useState(false);
  const [alternate, setAlternate] = useState(false);

  useEffect(() => {
    if (!active || !loaded) return;
    const timer = window.setInterval(() => setAlternate((current) => !current), interval);
    return () => window.clearInterval(timer);
  }, [active, interval, loaded]);

  const showSecond = loaded && (reduced ? settleOnSecond : alternate);
  return (
    <div ref={nearRef} className="landing-screen-sequence" data-alternate={showSecond}>
      <div className="landing-screen-front" ref={ref}>
        <Capture locale={first[0]} state={first[1]} priority={priority} />
        {children}
      </div>
      {near && (
        <div className="landing-screen-alternate">
          <Capture locale={second[0]} state={second[1]} onLoad={() => setLoaded(true)} />
        </div>
      )}
    </div>
  );
}

function HeroFilm({ film }: { film: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [wrapper, visible] = useVisible<HTMLDivElement>();
  const active = useActiveLoop(visible, useLandingReducedMotion());
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (active) void video.play().catch(() => undefined);
    else video.pause();
  }, [active]);
  return (
    <div className="landing-hero-film-frame" ref={wrapper} data-playing={active && ready}>
      <video
        className="landing-hero-film"
        src={film}
        ref={ref}
        muted
        playsInline
        loop
        preload="none"
        onPlaying={() => setReady(true)}
      />
    </div>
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
          {film && <HeroFilm film={film} />}
          <div className="landing-photo-inset landing-hero-capture" aria-hidden="true">
            <ScreenSequence first={[locale, "preview"]} second={[locale, "payday"]} priority />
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
  const [calendarRef, calendarVisible] = useVisible<HTMLDivElement>({ once: true });
  const calendar = (
    <div
      className="landing-calendar"
      ref={calendarRef}
      data-entered={calendarVisible}
      role="img"
      aria-label={dates.join(", ")}
    >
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
  const [ref, centered] = useViewportCenter<HTMLDivElement>();
  const arjun = scenarios.arjun;
  const ring = [
    arjun.pots.bills,
    arjun.pots.home,
    arjun.pots.safety,
    arjun.pots.grow,
    arjun.leftToSpend,
  ];
  const preview = (
    <ScreenSequence first={[locale, "preview"]} second={[locale, "rent"]} interval={4000}>
      {centered && (
        <div className="landing-signature-ring">
          <PlanRing salary={arjun.salary} locale={locale} values={ring} />
        </div>
      )}
    </ScreenSequence>
  );
  return (
    <div ref={ref} className="landing-plan-media" data-split={centered}>
      <Photograph
        slot="plan-hands"
        alt={text.photo.plan}
        overlay={
          <>
            {teamPhoto("plan-hands") && (
              <div className="landing-photo-inset" aria-hidden="true">
                {preview}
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
        <PhotographedDisplay slot="plan-hands">{preview}</PhotographedDisplay>
      </Photograph>
    </div>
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
  const [ref, visible] = useVisible<HTMLDivElement>({ threshold: 0.12 });
  const reduced = useLandingReducedMotion();
  const fan = (
    <div className="landing-spending-cards" aria-hidden="true">
      <PaymentCard appearance="Black" />
      <PaymentCard appearance="Pearl" />
      {replacement && <PaymentCard appearance="Desert Gold" />}
    </div>
  );
  return (
    <div
      ref={ref}
      className="landing-card-scene"
      data-fanned={visible}
      onPointerMove={reduced ? undefined : tilt}
      onPointerLeave={resetTilt}
    >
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
    </div>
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
              <ScreenSequence first={[locale, "invest"]} second={[locale, "gold"]} />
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
        <ScreenSequence first={[locale, "invest"]} second={[locale, "gold"]} />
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
          <ScreenSequence
            first={[locale, "home"]}
            second={[locale === "en" ? "ar" : "en", "home"]}
            interval={5000}
            settleOnSecond={false}
          />
        </div>
      }
    />
  );
}
