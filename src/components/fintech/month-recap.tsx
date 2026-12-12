import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Link } from "@tanstack/react-router";
import { CaretLeft } from "@phosphor-icons/react/dist/csr/CaretLeft";
import { CaretRight } from "@phosphor-icons/react/dist/csr/CaretRight";
import { Check } from "@phosphor-icons/react/dist/csr/Check";
import { Pause } from "@phosphor-icons/react/dist/csr/Pause";
import { Play } from "@phosphor-icons/react/dist/csr/Play";
import { X } from "@phosphor-icons/react/dist/csr/X";
import { AmountText, Button, IconButton, Sheet, Switch } from "@/components/ui/app-kit";
import { planPartIds } from "@/data/app-demo";
import { demoDates } from "@/data/demo-month";
import { useCopy, useLanguage } from "@/i18n/language";
import { gregorianDate, hijriDate } from "@/lib/uae-dates";
import { planRemainder, salaryFor, useAppStore, useWallet } from "@/state/store";
import { BrandLogo } from "./brand-logo";
import { gramLabel } from "@/lib/gold";
import { Sparkline } from "./sparkline";
import { PaydayRing } from "./payday";
import { FeeAmount, Performance } from "./percent-display";
import { percentOf, rateText } from "@/lib/format/percent";
import { DetailLine, DualDate, IllustrativeNote, Screen } from "./shared";
import { RecapExport } from "./recap-export";
import dusk from "@/assets/generated/recap-dusk.webp";
import evening from "@/assets/generated/recap-evening.webp";
import "./month-recap.css";

const slideCount = 5;

export function MonthRecap() {
  const hideWalletAmounts = useAppStore((state) => state.hiddenAmounts);
  const t = useCopy();
  const language = useLanguage();
  const wallet = useWallet();
  const story = useAppStore((state) => state.story);
  const day = useAppStore((state) => state.demoNow);
  const reduced = useAppStore((state) => state.reduceMotion);
  const [slide, setSlide] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [holding, setHolding] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [hideAmounts, setHideAmounts] = useState(true);
  const pointer = useRef<{ x: number; y: number; time: number }>(null);
  const still = reduced || globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const rtl = language === "ar";
  useEffect(() => {
    if (!playing || holding || sharing || still || slide >= slideCount - 1) return;
    const timer = window.setTimeout(() => setSlide(slide + 1), 6500);
    return () => window.clearTimeout(timer);
  }, [playing, holding, sharing, still, slide]);

  if (day < demoDates.recap) {
    return (
      <Screen title="January in review" back="/app/payday">
        <p>
          {t("Your recap is ready on {date}.", { date: gregorianDate(demoDates.recap, language) })}
        </p>
      </Screen>
    );
  }
  const advance = (by: number) =>
    setSlide((value) => Math.min(slideCount - 1, Math.max(0, value + by)));
  const endGesture = (event: PointerEvent<HTMLElement>) => {
    const origin = pointer.current;
    pointer.current = null;
    setHolding(false);
    if (!origin) return;
    const dx = event.clientX - origin.x;
    const dy = event.clientY - origin.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
      advance((rtl ? dx : -dx) > 0 ? 1 : -1);
    } else if (Math.abs(dx) < 15 && Math.abs(dy) < 15 && performance.now() - origin.time < 400) {
      const box = event.currentTarget.getBoundingClientRect();
      const next = rtl
        ? event.clientX < box.left + box.width / 2
        : event.clientX >= box.left + box.width / 2;
      advance(next ? 1 : -1);
    }
  };
  const transfer = wallet.transfers.find(({ id }) => id === wallet.planTransferId);
  const cleared = wallet.history.find(
    (entry) =>
      entry.paymentPot &&
      entry.kind === "Transfers" &&
      entry.date >= demoDates.payday &&
      entry.amount < 0,
  );
  const clearedPot = wallet.bigPayments.find(({ id }) => id === cleared?.paymentPot);
  const grow = wallet.approved ? wallet.draft.grow : 0;
  const goldGrams = wallet.history
    .filter((entry) => entry.date >= demoDates.preview && entry.date <= demoDates.recap)
    .reduce((sum, entry) => sum + (entry.goldGrams ?? 0), 0);
  const spend = planRemainder(story, wallet);
  const card = wallet.history.filter(
    (entry) =>
      entry.kind === "Card" &&
      entry.date >= demoDates.payday &&
      entry.date <= demoDates.recap &&
      entry.amount < 0,
  );
  const spent = -card.reduce((sum, entry) => sum + entry.amount, 0);
  const merchants = new Map<string, number>();
  for (const entry of card)
    merchants.set(entry.title, (merchants.get(entry.title) ?? 0) - entry.amount);
  const top = [...merchants].sort((a, b) => b[1] - a[1]).slice(0, 3);
  const spendPercent = spend > 0 ? Math.round((spent * 100) / spend) : 0;
  const titles = [
    wallet.approved ? "January, sorted." : "January in review",
    "Family",
    "Big payments",
    "Grow",
    "Spend and what's next",
  ];
  const rows = [
    { key: "Family", amount: transfer?.amount, done: transfer?.arrived },
    { key: "Big payments", amount: cleared ? -cleared.amount : undefined, done: Boolean(cleared) },
    { key: "Grow", amount: grow || undefined, done: grow > 0 },
  ];
  const privateAmounts = hideAmounts || hideWalletAmounts;
  const shareTitle = t(wallet.approved ? "January, sorted." : "January in review");

  return (
    <main
      className="fs-recap"
      style={{ "--recap-art": `url("${slide % 2 ? evening : dusk}")` } as CSSProperties}
    >
      <header className="fs-recap-header">
        <div className="fs-recap-progress" aria-hidden="true">
          {titles.map((title, index) => (
            <span key={title} data-seen={index <= slide} />
          ))}
        </div>
        <div className="fs-recap-tools">
          <IconButton label="Close recap" to="/app/payday">
            <X aria-hidden="true" />
          </IconButton>
          {!still && slide < slideCount - 1 && (
            <IconButton
              label={playing ? "Pause recap" : "Play recap"}
              onClick={() => setPlaying(!playing)}
            >
              {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            </IconButton>
          )}
        </div>
      </header>
      <p className="sr-only" role="status">
        {t("Slide {index} of {total}", { index: slide + 1, total: slideCount })}
      </p>
      <article
        className="fs-recap-slide"
        key={slide}
        data-slide={slide + 1}
        onPointerDown={(event) => {
          if (event.target instanceof Element && event.target.closest("button,a,input")) return;
          pointer.current = { x: event.clientX, y: event.clientY, time: performance.now() };
          event.currentTarget.setPointerCapture?.(event.pointerId);
          setHolding(true);
        }}
        onPointerUp={endGesture}
        onPointerCancel={() => {
          pointer.current = null;
          setHolding(false);
        }}
      >
        <h1 className="fs-title">{t(titles[slide]!)}</h1>
        {slide === 0 && (
          <>
            <DualDate day={demoDates.recap} />
            {wallet.approved ? (
              <>
                <p>
                  {t("One approval on {date}.", {
                    date: gregorianDate(wallet.approvedOn ?? demoDates.payday, language, {
                      year: undefined,
                    }),
                  })}
                </p>
                <p>
                  {t("Your plan ran on {date}.", {
                    date: gregorianDate(wallet.appliedOn ?? demoDates.payday, language, {
                      year: undefined,
                    }),
                  })}
                </p>
                <PaydayRing
                  inverse
                  title="Salary"
                  salary={salaryFor(story, wallet)}
                  values={[...planPartIds.map((part) => wallet.draft[part]), spend]}
                />
                <ul className="fs-recap-parts">
                  {["Bills", "Family", "Safety", "Grow", "Spend"].map((item) => (
                    <li key={item}>{t(item)}</li>
                  ))}
                </ul>
                <p>
                  {t("Safety progress")} ·{" "}
                  <bdi dir="ltr">
                    {rateText(percentOf(wallet.pots.safety, wallet.targets.safety))}
                  </bdi>{" "}
                  {t("of your cushion target")}
                </p>
              </>
            ) : (
              <p>{t("Your salary stayed available to spend. No plan was approved.")}</p>
            )}
          </>
        )}
        {slide === 1 &&
          (transfer ? (
            <>
              <p>{t(transfer.arrived ? "Mum received" : "Family transfer sent")}</p>
              <p className="fs-recap-value">
                <AmountText value={transfer.received} currency={transfer.recipient.currency} />
              </p>
              <p>
                {t(transfer.arrived ? "1 transfer · arrived in 4 hours" : "Transfer in progress")}
              </p>
              <p>
                {t("Transfer fee")} <FeeAmount amount={transfer.fee} base={transfer.amount} />
              </p>
            </>
          ) : (
            <p>{t("No family transfer was made from your plan.")}</p>
          ))}
        {slide === 2 &&
          (cleared ? (
            <>
              <p>{t(cleared.title)}</p>
              <p className="fs-recap-value">
                <AmountText value={-cleared.amount} />
              </p>
              <p>
                {t(
                  cleared.paymentDue === cleared.date
                    ? "Paid on time from your {pot} pot."
                    : "Paid from your {pot} pot on {date}.",
                  {
                    pot: t(clearedPot?.name ?? "Bills"),
                    date: gregorianDate(cleared.date, language, { year: undefined }),
                  },
                )}
              </p>
            </>
          ) : (
            <p>{t("No scheduled payment cleared from your pots this month.")}</p>
          ))}
        {slide === 3 && (
          <>
            {grow ? (
              <>
                <p className="fs-recap-value">
                  <AmountText value={grow} />
                </p>
                <p>
                  {t("Invested · portfolio")}
                  <br />
                  <Performance amount={Math.round(grow * 0.0194)} base={grow} period="1M" />
                </p>
                <div className="fs-recap-chart">
                  <Sparkline
                    seed={`recap-${story}`}
                    label="Illustrative change"
                    period="1 month"
                    value={grow + Math.round(grow * 0.0194)}
                    movement={Math.round(grow * 0.0194)}
                  />
                </div>
              </>
            ) : (
              <p>{t("No Grow contribution was invested this month.")}</p>
            )}
            {!hideWalletAmounts && goldGrams > 0 && (
              <p>{t("{grams} g of gold bought", { grams: gramLabel(goldGrams) })}</p>
            )}
          </>
        )}
        {slide === 4 && (
          <>
            <p className="fs-recap-value">
              <AmountText value={spent} />
            </p>
            <p>
              {wallet.approved ? (
                <>
                  {t("of")} <AmountText value={spend} /> {t("spent")}
                </>
              ) : (
                t("Spent on your card")
              )}
            </p>
            <ul className="fs-recap-merchants">
              {top.map(([name]) => (
                <li key={name}>
                  <BrandLogo brand={name} /> {name}
                </li>
              ))}
            </ul>
            <p>{t("February plan ready on 25 Feb.")}</p>
            <div className="fs-recap-eid">
              <p>{t("Ramadan is expected to begin around 8 Feb.")}</p>
              <Link to="/app/payday/big-payments/add" search={{ kind: "eid" }}>
                {t("Set up an Eid pot")}
              </Link>
            </div>
            <Button
              className="fs-recap-share"
              onClick={() => {
                setHideAmounts(true);
                setSharing(true);
              }}
            >
              {t("Share recap")}
            </Button>
          </>
        )}
      </article>
      <IllustrativeNote message="The recap uses illustrative figures." />
      <nav
        className="fs-recap-controls"
        aria-label={t("Recap slides")}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          advance((event.key === "ArrowRight") === !rtl ? 1 : -1);
        }}
      >
        <Button
          size="icon"
          variant="text"
          aria-label={t("Previous slide")}
          disabled={slide === 0}
          onClick={() => advance(-1)}
        >
          <CaretLeft className="fs-directional" aria-hidden="true" />
        </Button>
        <span aria-hidden="true">
          <bdi dir="ltr">
            {slide + 1} / {slideCount}
          </bdi>
        </span>
        <Button
          size="icon"
          variant="text"
          aria-label={t("Next slide")}
          disabled={slide === slideCount - 1}
          onClick={() => advance(1)}
        >
          <CaretRight className="fs-directional" aria-hidden="true" />
        </Button>
      </nav>
      <Sheet title="Share recap" open={sharing} onOpenChange={setSharing} full>
        <label className="fs-control-switch">
          {t("Hide amounts")} <Switch checked={hideAmounts} onCheckedChange={setHideAmounts} />
        </label>
        <div className="fs-recap-summary">
          <h3>{shareTitle}</h3>
          <DualDate day={demoDates.recap} />
          <dl>
            {rows.map(({ key, amount, done }) => (
              <DetailLine key={key} label={key}>
                {privateAmounts || amount === undefined ? (
                  done ? (
                    <>
                      <Check size={16} aria-hidden="true" />
                      <span className="sr-only">{t("Completed")}</span>
                    </>
                  ) : (
                    t("No activity")
                  )
                ) : (
                  <AmountText value={amount} />
                )}
              </DetailLine>
            ))}
            <DetailLine label="Spend">
              {privateAmounts && wallet.approved ? (
                <bdi dir="ltr">{spendPercent}%</bdi>
              ) : privateAmounts ? (
                t("Amount hidden")
              ) : (
                <AmountText value={spent} />
              )}
            </DetailLine>
          </dl>
        </div>
        {sharing && (
          <RecapExport
            card={{
              language,
              title: shareTitle,
              dates: [
                gregorianDate(demoDates.recap, language),
                hijriDate(demoDates.recap, language),
              ],
              disclaimer: t(
                "Prototype with illustrative data. Not an offer of financial services.",
              ),
              rows: [
                ...rows.map(({ key, amount, done }) => ({
                  label: t(key),
                  value:
                    !privateAmounts && amount !== undefined
                      ? amount
                      : done
                        ? "✓"
                        : t("No activity"),
                })),
                {
                  label: t("Spend"),
                  value: privateAmounts
                    ? wallet.approved
                      ? `${spendPercent}%`
                      : t("Amount hidden")
                    : spent,
                },
              ],
            }}
          />
        )}
      </Sheet>
    </main>
  );
}
