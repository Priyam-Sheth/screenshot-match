import { CalendarDots as CalendarDays } from "@phosphor-icons/react/dist/csr/CalendarDots";
import { Check } from "@phosphor-icons/react/dist/csr/Check";
import { CaretRight as ChevronRight } from "@phosphor-icons/react/dist/csr/CaretRight";
import { Bank as Landmark } from "@phosphor-icons/react/dist/csr/Bank";
import { DeviceMobile as Smartphone } from "@phosphor-icons/react/dist/csr/DeviceMobile";
import { useEffect, useState } from "react";
import { LandingDirham } from "./dirham-glyph";
import { SuccessCheck } from "@/components/foundation/success-check";
import passEn from "@/assets/uae-pass/continue-en.svg?url";
import passAr from "@/assets/uae-pass/continue-ar.svg?url";
import { goldMinimum, goldPrice, karatPrice } from "@/lib/gold";
import { livePrice } from "@/lib/chart-series";
import { demoStart } from "@/data/app-demo";
import { demoDates } from "@/data/demo-month";
import type { LandingLocale } from "./copy";
import { LandingMoney } from "./money";
import { useActiveLoop, useLandingReducedMotion, useVisible } from "./motion";
import { ProductScreen } from "./product-screen";
import "./uae.css";

const localized = {
  en: {
    title: "Built here. For here.",
    intro: "Made for how life and money work in the Emirates.",
    example: "Example · UAE app prototype",
    home: "The app’s Home screen",
    languageTitle: "Arabic and the dirham",
    language: "The new dirham sign. Full Arabic, right to left.",
    showEnglish: "Show English",
    showArabic: "Show Arabic",
    pass: "UAE PASS",
    passButton: "Continue with UAE PASS",
    passLead: "Open an account with your national digital ID. Review your details.",
    passDetails: ["Name", "Employer", "Arjun", "Acme Technologies LLC"],
    aani: "Aani",
    aaniLead: "Pay by phone number. Aani sends money instantly in the UAE.",
    send: "Preview transfer",
    sending: "Sending example",
    sent: "Sent instantly",
    payments: "Rent cheques and school fees",
    paymentsLead: "Big payments, saved every payday.",
    showRent: "Rent",
    showSchool: "School fees",
    schoolDue: "Next term",
    exampleDays: "Days to the next school fee",
    gold: "Dubai gold",
    goldFrom: "Dubai gold, from",
    perGram: "per gram",
    karat: "K",
    goldSource: "Example · App gold quote",
    halal: "Eid and Halal mode",
    halalLead: "Plan for Eid. Optional Halal investing.",
    halalOn: "Halal investing",
    eid: "Eid pot",
    situations: "Made for",
    built: ["First time investing", "Family costs first", "Rent by cheque", "Want full control"],
    coming: ["Saving for a flat", "Talk to an adviser"],
    comingLabel: "Coming 2027",
  },
  ar: {
    title: "صُمّم هنا، ولحياتك هنا.",
    intro: "صمّمناه ليناسب حياتك وطريقة إدارة أموالك في الإمارات.",
    example: "مثال · النموذج التوضيحي للإمارات",
    home: "الصفحة الرئيسية للتطبيق",
    languageTitle: "العربية ورمز الدرهم",
    language: "رمز الدرهم الجديد. وعربية كاملة من اليمين إلى اليسار.",
    showEnglish: "اعرض الإنجليزية",
    showArabic: "اعرض العربية",
    pass: "الهوية الرقمية",
    passButton: "تابع بالهوية الرقمية",
    passLead: "افتح حسابًا بهويتك الوطنية الرقمية. ثم راجع بياناتك.",
    passDetails: ["الاسم", "جهة العمل", "أرجون", "Acme Technologies LLC"],
    aani: "آني",
    aaniLead: "ادفع برقم الهاتف. ترسل آني المال فورًا داخل الإمارات.",
    send: "عاين التحويل",
    sending: "جارٍ إرسال التحويل التوضيحي",
    sent: "أُرسل فورًا",
    payments: "شيكات الإيجار ورسوم الدراسة",
    paymentsLead: "ادّخر للدفعات الكبيرة كل يوم راتب.",
    showRent: "الإيجار",
    showSchool: "رسوم الدراسة",
    schoolDue: "الفصل المقبل",
    exampleDays: "أيام حتى موعد رسوم الدراسة",
    gold: "ذهب دبي",
    goldFrom: "ذهب دبي، من",
    perGram: "لكل غرام",
    karat: " قيراط",
    goldSource: "مثال · سعر الذهب التوضيحي في التطبيق",
    halal: "العيد ووضع الاستثمار الحلال",
    halalLead: "خطّط للعيد. الاستثمار الحلال اختياري.",
    halalOn: "الاستثمار الحلال",
    eid: "حساب العيد",
    situations: "يناسبك إذا كنت",
    built: [
      "تستثمر للمرة الأولى",
      "تقدّم مصاريف العائلة",
      "تدفع الإيجار بشيكات",
      "تريد التحكّم الكامل",
    ],
    coming: ["تدّخر لشراء شقة", "تريد التحدث مع مستشار"],
    comingLabel: "قريبًا في 2027",
  },
} as const;
const schoolDays = Math.round(
  (Date.parse(demoDates.schoolFees) - Date.parse(demoStart)) / 86_400_000,
);
const goldSamples = [0.65, 0.34, 0.78].reduce<number[]>(
  (values, random) => [...values, livePrice({ time: 0, value: values.at(-1)! }, random).value],
  [goldPrice],
);

export function GoldChip({
  locale,
  variant = "full",
}: {
  locale: LandingLocale;
  variant?: "full" | "small";
}) {
  const copy = localized[locale];
  const [ref, visible] = useVisible<HTMLDivElement>();
  const reduced = useLandingReducedMotion();
  const running = useActiveLoop(visible, reduced);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!running || tick >= goldSamples.length - 1) return;
    const timer = window.setTimeout(() => setTick(tick + 1), 650);
    return () => window.clearTimeout(timer);
  }, [running, tick]);
  const price = reduced ? goldPrice : goldSamples[tick]!;
  return (
    <div ref={ref} className={`landing-gold-chip landing-gold-${variant}`}>
      <div>
        <span className="landing-karat" dir="ltr">
          24{copy.karat}
        </span>
        <strong>
          <LandingMoney locale={locale} value={price} roll decimals />
        </strong>
        <span>{copy.perGram}</span>
      </div>
      {variant === "full" && (
        <dl>
          {[22, 21, 18].map((karat) => (
            <div key={karat}>
              <dt>
                {karat}
                {copy.karat}
              </dt>
              <dd>
                <LandingMoney locale={locale} value={karatPrice(karat, price)} roll decimals />
              </dd>
            </div>
          ))}
        </dl>
      )}
      <p className="landing-source">{copy.goldSource}</p>
    </div>
  );
}

export function UAEFeatures({ locale }: { locale: LandingLocale }) {
  const copy = localized[locale];
  const [ref, visible] = useVisible<HTMLDivElement>({ once: true });
  const reduced = useLandingReducedMotion();
  const [screen, setScreen] = useState<LandingLocale>(locale);
  const [verified, setVerified] = useState(false);
  const [transfer, setTransfer] = useState<"ready" | "sending" | "sent">("ready");
  const [schedule, setSchedule] = useState<"rent" | "school">("rent");
  const [halal, setHalal] = useState(false);

  useEffect(() => {
    if (!visible) return;
    if (reduced) {
      setVerified(true);
      setTransfer("sent");
      return;
    }
    const showArabic = window.setTimeout(() => setScreen("ar"), 750);
    const fillIdentity = window.setTimeout(() => setVerified(true), 1100);
    const send = window.setTimeout(
      () => setTransfer((value) => (value === "ready" ? "sending" : value)),
      1350,
    );
    return () => {
      window.clearTimeout(showArabic);
      window.clearTimeout(fillIdentity);
      window.clearTimeout(send);
    };
  }, [visible, reduced]);
  useEffect(() => {
    if (transfer !== "sending") return;
    const timer = window.setTimeout(() => setTransfer("sent"), reduced ? 0 : 3_000);
    return () => window.clearTimeout(timer);
  }, [transfer, reduced]);

  return (
    <section
      id="made-for-the-uae"
      className="landing-section landing-uae"
      aria-labelledby="landing-uae-title"
    >
      <div className="landing-wrap">
        <h2 id="landing-uae-title">{copy.title}</h2>
        <p className="landing-lead">{copy.intro}</p>
        <div className="landing-bento" ref={ref} data-visible={visible}>
          <article className="landing-tile landing-tile-language">
            <div className="landing-bento-lead">
              <p className="landing-dirham-mark" aria-hidden="true">
                <span className="landing-dirham-word">{locale === "en" ? "Dirham" : "الدرهم"}</span>
                <LandingDirham />
              </p>
              <h3>{copy.languageTitle}</h3>
              <p>{copy.language}</p>
              <button
                type="button"
                className="landing-mini-action"
                onClick={() => setScreen(screen === "en" ? "ar" : "en")}
              >
                {screen === "en" ? copy.showArabic : copy.showEnglish}
              </button>
            </div>
            <div className="landing-bento-phone" key={screen}>
              <ProductScreen locale={screen} screen="home" description={copy.home} />
            </div>
          </article>
          <article className="landing-tile landing-tile-pass">
            <Landmark size={26} aria-hidden="true" />
            <h3>{copy.pass}</h3>
            <p>{copy.passLead}</p>
            <button
              type="button"
              className="landing-pass-preview"
              onClick={() => setVerified(!verified)}
              aria-expanded={verified}
              aria-label={copy.passButton}
            >
              <img
                src={locale === "en" ? passEn : passAr}
                width={280}
                height={48}
                alt=""
                loading="lazy"
              />
            </button>
            <dl className="landing-verify" hidden={!verified}>
              <div>
                <dt>{copy.passDetails[0]}</dt>
                <dd>{copy.passDetails[2]}</dd>
              </div>
              <div>
                <dt>{copy.passDetails[1]}</dt>
                <dd lang="en" dir="ltr">
                  {copy.passDetails[3]}
                </dd>
              </div>
            </dl>
          </article>
          <article className="landing-tile landing-tile-aani">
            <div className="landing-aani-brand">
              <img src="/logos/aani.svg" alt="" width={68} height={30} loading="lazy" />
              <Smartphone size={25} aria-hidden="true" />
            </div>
            <h3>{copy.aani}</h3>
            <p>{copy.aaniLead}</p>
            <bdi dir="ltr">+971 50 ••• ••••</bdi>
            <button
              className="landing-mini-action"
              type="button"
              onClick={() => setTransfer("sending")}
              disabled={transfer === "sending"}
            >
              {copy.send}
              <ChevronRight size={17} aria-hidden="true" />
            </button>
            <p className="landing-sent" role="status">
              {transfer === "sent" ? (
                <>
                  <SuccessCheck size={21} />
                  {copy.sent}
                </>
              ) : transfer === "sending" ? (
                copy.sending
              ) : (
                ""
              )}
            </p>
          </article>
          <article className="landing-tile landing-tile-payments">
            <CalendarDays size={26} aria-hidden="true" />
            <h3>{copy.payments}</h3>
            <p>{copy.paymentsLead}</p>
            <div className="landing-tile-switch">
              <button
                type="button"
                onClick={() => setSchedule("rent")}
                aria-pressed={schedule === "rent"}
              >
                {copy.showRent}
              </button>
              <button
                type="button"
                onClick={() => setSchedule("school")}
                aria-pressed={schedule === "school"}
              >
                {copy.showSchool}
              </button>
            </div>
            {schedule === "rent" ? (
              <ol className="landing-cheque-track">
                {(locale === "en"
                  ? ["Jan", "Apr", "Jul", "Oct"]
                  : ["يناير", "أبريل", "يوليو", "أكتوبر"]
                ).map((month) => (
                  <li key={month}>{month}</li>
                ))}
              </ol>
            ) : (
              <p className="landing-countdown">
                <strong>{schoolDays}</strong> {copy.exampleDays}
              </p>
            )}
          </article>
          <article className="landing-tile landing-tile-gold">
            <h3>{copy.gold}</h3>
            <GoldChip locale={locale} />
            <p>
              {copy.goldFrom} <LandingMoney locale={locale} value={goldMinimum} />.
            </p>
          </article>
          <article className="landing-tile landing-tile-eid">
            <h3>{copy.halal}</h3>
            <p>{copy.halalLead}</p>
            <label>
              {copy.eid}
              <progress value={3} max={4} />
            </label>
            <label className="landing-school-toggle">
              <input
                role="switch"
                type="checkbox"
                checked={halal}
                onChange={(event) => setHalal(event.target.checked)}
              />
              {copy.halalOn}
            </label>
          </article>
        </div>
        <p className="landing-source">{copy.example}</p>
        <h3 className="landing-situations-title">{copy.situations}</h3>
        <ul className="landing-situations" aria-label={copy.situations} tabIndex={0}>
          {copy.built.map((item) => (
            <li key={item}>
              <Check size={17} aria-hidden="true" />
              {item}
            </li>
          ))}
          {copy.coming.map((item) => (
            <li key={item}>
              {item}
              <small>{copy.comingLabel}</small>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
