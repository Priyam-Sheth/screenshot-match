import { Plus } from "@phosphor-icons/react/dist/csr/Plus";
import { lazy, Suspense, useEffect, useState } from "react";
import stone from "@/assets/landing/travertine.webp";
import { CardFront } from "@/components/foundation/card-front";
import { landingCopy, navigation, research, type LandingLocale } from "./copy";
import { faqCopy } from "./faq-copy";
import { AppLink, LanguageSwitch } from "./header";
import { useVisible } from "./motion";
import { photoCredits, teamPhoto, type PhotoSlot } from "./photography";
import "./closing.css";

const QRCode = lazy(() => import("./qr"));

const closing = {
  en: {
    faq: "A few things you might ask.",
    final: "Your next payday could be your first sorted one.",
    scan: "Open on your phone",
    sources: "Sources",
    product: "Product",
    legal: "Legal",
    risk: "Capital at risk. You may get back less than you invest.",
    trademark: "Trade Republic and the product marks belong to their respective owners.",
    credits: "Image credits",
    materials: "Bokeh, silk, travertine and card textures · Generated materials",
    fixtures: "Demo values",
    currency: "Official dirham symbol",
    privacy: "Risk, costs and licence",
  },
  ar: {
    faq: "أسئلة قد تطرحها.",
    final: "قد يبدأ ترتيب شهرك من يوم راتبك المقبل.",
    scan: "افتح على هاتفك",
    sources: "المصادر",
    product: "التطبيق",
    legal: "معلومات قانونية",
    risk: "رأس مالك معرّض للخطر. قد تستردّ أقل مما استثمرت.",
    trademark: "تعود تريد ريبابليك والعلامات التجارية إلى أصحابها.",
    credits: "مصادر الصور",
    materials: "أضواء الغروب والحرير والحجر وخامات البطاقات · صور مولّدة",
    fixtures: "الأرقام التوضيحية",
    currency: "رمز الدرهم الرسمي",
    privacy: "المخاطر والتكاليف والترخيص",
  },
} as const;

export function Faq({ locale }: { locale: LandingLocale }) {
  return (
    <div id="faq" className="landing-wrap landing-faq">
      <h2 id="landing-faq-title">{closing[locale].faq}</h2>
      <div className="landing-faq-items">
        {faqCopy[locale].map(([question, answer]) => (
          <details key={question} name="landing-faq">
            <summary>
              {question}
              <Plus size={21} aria-hidden="true" />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

function PhoneQr({ locale }: { locale: LandingLocale }) {
  const [ref, near] = useVisible<HTMLDivElement>({ rootMargin: "200px", once: true });
  const [href, setHref] = useState("");
  useEffect(() => {
    if (near) setHref(new URL(`/app?lang=${locale}`, location.origin).href);
  }, [near, locale]);
  return (
    <div ref={ref} className="landing-qr-wrap">
      <AppLink locale={locale} className="landing-qr">
        <span aria-hidden="true" className="landing-qr-image">
          {href && (
            <Suspense fallback={null}>
              <QRCode href={href} />
            </Suspense>
          )}
        </span>
        <span>{closing[locale].scan}</span>
      </AppLink>
    </div>
  );
}

export function CloseLanding({ locale }: { locale: LandingLocale }) {
  return (
    <section
      className="landing-dark landing-section landing-close"
      data-landing-theme
      data-theme="dark"
      aria-labelledby="landing-faq-title"
    >
      <Faq locale={locale} />
      <div className="landing-final">
        <img
          className="landing-final-stone"
          src={stone}
          alt=""
          width={1120}
          height={630}
          loading="lazy"
          decoding="async"
        />
        <div className="landing-wrap landing-final-layout">
          <div className="landing-final-copy">
            <h2>{closing[locale].final}</h2>
            <div className="landing-final-actions">
              <AppLink locale={locale} />
              <PhoneQr locale={locale} />
            </div>
          </div>
          <div className="landing-final-card landing-metal-card" aria-hidden="true" dir="ltr">
            <CardFront appearance="Desert Gold" lazy />
          </div>
        </div>
      </div>
    </section>
  );
}

export function LandingFooter({ locale }: { locale: LandingLocale }) {
  const text = closing[locale];
  return (
    <footer className="landing-footer" data-landing-theme data-theme="dark">
      <div className="landing-wrap">
        <div className="landing-footer-grid">
          <div>
            <h2>{text.product}</h2>
            <ul>
              {navigation.map(([id, en, ar]) => (
                <li key={id}>
                  <a href={`#${id}`}>{locale === "en" ? en : ar}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>{text.legal}</h2>
            <ul>
              <li>
                <a href="#fees">{text.privacy}</a>
              </li>
              <li>
                <LanguageSwitch locale={locale} />
              </li>
            </ul>
          </div>
          <div>
            <h2>{text.sources}</h2>
            <ul>
              <li>
                <a href={research.remittances}>
                  {locale === "en"
                    ? "Central Bank of the UAE · Financial Stability Report 2025"
                    : "مصرف الإمارات المركزي · تقرير الاستقرار المالي 2025"}
                </a>
              </li>
              <li>
                <a href={research.retirement}>
                  {locale === "en"
                    ? "BlackRock · Read on Retirement GCC 2026"
                    : "بلاك روك · دراسة التقاعد في الخليج 2026"}
                </a>
              </li>
              <li>
                <a href="https://centralbank.ae/en/our-operations/currency-and-coins/">
                  {text.currency}
                </a>
              </li>
              <li>
                <a href="/app/payday/preview">{text.fixtures}</a>
              </li>
            </ul>
          </div>
          <div>
            <h2>{text.credits}</h2>
            <ul>
              {(Object.entries(photoCredits) as [PhotoSlot, (typeof photoCredits)[PhotoSlot]][])
                .filter(([slot]) => !teamPhoto(slot))
                .map(([slot, credit]) => (
                  <li key={slot}>
                    <a href={credit.source} lang="en">
                      {credit.photographer} / Pexels
                    </a>
                  </li>
                ))}
              <li>{text.materials}</li>
            </ul>
          </div>
        </div>
        <div className="landing-footer-bottom">
          <p>{text.risk}</p>
          <p>{landingCopy[locale].prototype}</p>
          <p>{text.trademark}</p>
        </div>
      </div>
    </footer>
  );
}
