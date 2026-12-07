import { CalendarCheck } from "@phosphor-icons/react/dist/csr/CalendarCheck";
import { Check } from "@phosphor-icons/react/dist/csr/Check";
import { Scan } from "@phosphor-icons/react/dist/csr/Scan";
import { Clock as Clock3 } from "@phosphor-icons/react/dist/csr/Clock";
import { Receipt as ReceiptText } from "@phosphor-icons/react/dist/csr/Receipt";
import { Shield } from "@phosphor-icons/react/dist/csr/Shield";
import { useEffect, useRef, useState } from "react";
import type { LandingLocale } from "./copy";
import { LandingMoney } from "./money";
import { ProductScreen } from "./product-screen";
import { productPhoto } from "./product-photos";
import { useVisible } from "./motion";
import "./story.css";

const details = {
  en: {
    title: "Here’s your month.",
    intro: "From the plan before payday to the last bill.",
    source: "Example · December and January prototype",
    face: "Face ID",
    warning: "Salary lower than expected?",
    warningLine: "Nothing runs. Your plan waits for you, and rent and school fees stay safe.",
    chapters: [
      [
        "25 Dec",
        "Your plan arrives early.",
        "Change anything. Approve now. It runs on payday.",
        "Your draft plan",
        "Preview before payday",
      ],
      [
        "28 Dec",
        "One tap. Done.",
        "Bills, family, savings and investing, all at once.",
        "Payday plan",
        "One approval",
      ],
      [
        "11 Jan",
        "A gentle halfway check.",
        "Know if you’re spending fast, before it’s too late.",
        "Mid-month spending check",
        "Spending check",
      ],
      [
        "15 Jan",
        "Rent day, no stress.",
        "Your Rent pot filled every payday. The cheque just clears.",
        "Rent pot schedule",
        "Cheque cleared",
      ],
      [
        "27 Jan",
        "Your month in one story.",
        "Rent paid. Family paid. Money invested.",
        "Monthly recap",
        "Your monthly recap",
      ],
    ],
  },
  ar: {
    title: "هكذا يبدو شهرك.",
    intro: "من خطة ما قبل يوم الراتب إلى آخر فاتورة.",
    source: "مثال · النموذج التوضيحي لديسمبر ويناير",
    face: "بصمة الوجه",
    warning: "هل وصل راتب أقل من المتوقع؟",
    warningLine: "لا تُنفّذ أي دفعة. خطتك تنتظرك، ويبقى مال الإيجار والدراسة محفوظًا.",
    chapters: [
      [
        "25 ديسمبر",
        "تصلك خطتك مبكرًا.",
        "عدّل ما تشاء. وافق الآن. تُنفّذ في يوم الراتب.",
        "مسودة خطتك",
        "المعاينة قبل يوم الراتب",
      ],
      [
        "28 ديسمبر",
        "ضغطة واحدة. وتمّ.",
        "الفواتير والعائلة والادخار والاستثمار، دفعة واحدة.",
        "خطة يوم الراتب",
        "موافقة واحدة",
      ],
      [
        "11 يناير",
        "مراجعة بسيطة في منتصف الشهر.",
        "اعرف إن كنت تنفق بسرعة قبل فوات الأوان.",
        "مراجعة الإنفاق في منتصف الشهر",
        "مراجعة الإنفاق",
      ],
      [
        "15 يناير",
        "يوم الإيجار بلا قلق.",
        "ادّخرت للإيجار كل يوم راتب. حان موعد صرف الشيك.",
        "جدول ادخار الإيجار",
        "صُرف الشيك",
      ],
      [
        "27 يناير",
        "شهرك في قصة واحدة.",
        "دفعت الإيجار. أرسلت مال العائلة. واستثمرت.",
        "ملخّص الشهر",
        "ملخّص شهرك",
      ],
    ],
  },
} as const;
const routes = ["preview", "plan", "pace", "rent", "recap"] as const;
const dates = ["2026-12-25", "2026-12-28", "2027-01-11", "2027-01-15", "2027-01-27"];
const icons = [CalendarCheck, Check, Clock3, ReceiptText, CalendarCheck];

export function PaydayStory({ locale }: { locale: LandingLocale }) {
  const copy = details[locale];
  const root = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState(0);
  const [section, near] = useVisible<HTMLElement>({ rootMargin: "250px", once: true });
  useEffect(() => {
    if (!near || !matchMedia("(min-width: 59rem)").matches) return;
    for (const route of routes) {
      const url = productPhoto(locale, route);
      if (url) new Image().src = url;
    }
  }, [near, locale]);
  useEffect(() => {
    if (!root.current || !("IntersectionObserver" in window)) return;
    const chapters = root.current.querySelectorAll<HTMLElement>("[data-chapter]");
    let observer: IntersectionObserver;
    const observe = () => {
      observer?.disconnect();
      const top = Math.floor(window.innerHeight * 0.39);
      const bottom = Math.floor(window.innerHeight * 0.49);
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting)
              setChapter(Number((entry.target as HTMLElement).dataset["chapter"]));
          }
        },
        { rootMargin: `-${top}px 0px -${bottom}px` },
      );
      for (const item of chapters) observer.observe(item);
    };
    observe();
    window.addEventListener("resize", observe);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", observe);
    };
  }, []);

  function preview(position: number) {
    const [date, , , description, popout] = copy.chapters[position]!;
    const Icon = icons[position]!;
    return (
      <figure className="landing-story-preview">
        <p className="landing-story-date" aria-hidden="true">
          <time dateTime={dates[position]}>{date}</time>
        </p>
        <div className="landing-story-device" key={position}>
          <ProductScreen
            locale={locale}
            screen={routes[position]!}
            description={description}
            fallback="preview"
          />
          <div className="landing-popout landing-story-pop">
            <Icon size={20} aria-hidden="true" />
            <span>
              {popout}
              {position === 3 && (
                <strong>
                  <LandingMoney locale={locale} value={1_350_000} />
                </strong>
              )}
            </span>
          </div>
          {position === 1 && (
            <div className="landing-popout landing-story-face">
              <Scan size={20} aria-hidden="true" />
              {copy.face}
            </div>
          )}
        </div>
        <figcaption className="landing-source">{copy.source}</figcaption>
      </figure>
    );
  }

  return (
    <section
      ref={section}
      id="how-it-works"
      className="landing-section landing-dark landing-story"
      aria-labelledby="landing-story-title"
    >
      <div className="landing-wrap">
        <h2 id="landing-story-title">{copy.title}</h2>
        <p className="landing-lead">{copy.intro}</p>
        <div className="landing-story-grid" ref={root}>
          <ol className="landing-chapters">
            {copy.chapters.map(([date, title, lead], index) => (
              <li key={date} data-chapter={index}>
                <time dateTime={dates[index]}>{date}</time>
                <h3>{title}</h3>
                <p>{lead}</p>
                <div className="landing-story-mobile">{preview(index)}</div>
              </li>
            ))}
          </ol>
          <div className="landing-story-pinned">{preview(chapter)}</div>
        </div>
        <aside className="landing-story-warning">
          <Shield size={25} aria-hidden="true" />
          <p>
            <strong>{copy.warning}</strong> {copy.warningLine}
          </p>
        </aside>
      </div>
    </section>
  );
}
