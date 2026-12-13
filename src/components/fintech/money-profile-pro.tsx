import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowDownLeft } from "@phosphor-icons/react/dist/csr/ArrowDownLeft";
import { ArrowUpRight } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import { Bell } from "@phosphor-icons/react/dist/csr/Bell";
import { ChartLineUp } from "@phosphor-icons/react/dist/csr/ChartLineUp";
import { Newspaper } from "@phosphor-icons/react/dist/csr/Newspaper";
import { Star } from "@phosphor-icons/react/dist/csr/Star";
import { AmountText, Button, Sheet } from "@/components/ui/app-kit";
import { Dirham } from "@/components/ui/dirham";
import { assetByTicker, assets, type Asset } from "@/data/app-demo";
import { useCopy } from "@/i18n/language";
import { chartGeometry } from "@/lib/chart-geometry";
import { chartRanges, priceSeries, type ChartRange } from "@/lib/chart-series";
import { signedPercent } from "@/lib/format/percent";
import { useAppStore, useWallet } from "@/state/store";
import { Action, Screen } from "./shared";

const root = "/app/profile/money-profile";
const tabs = [
  ["Markets", ChartLineUp],
  ["News", Newspaper],
  ["Watchlist", Star],
] as const;
const categories = [
  "Popular",
  "Indices",
  "Index futures",
  "Stocks",
  "Commodities",
  "Gold",
  "Currencies",
  "Crypto",
  "Bonds",
  "ETFs",
  "Funds",
] as const;
type Category = (typeof categories)[number];
const assetTabs = [
  "Overview",
  "Technicals",
  "News",
  "Analysis",
  "Historical data",
  "Markets",
  "Chart",
] as const;
type AssetTab = (typeof assetTabs)[number];
type Quote = Pick<Asset, "ticker" | "name" | "price" | "currency" | "change" | "exchange">;

const samples = [
  ["BTC/USD", "Bitcoin", 4_803_410, 2.68, "Crypto"],
  ["SPX", "S&P 500", 706_617, 0.28, "Indices"],
  ["DJI", "Dow Jones", 4_899_388, -0.31, "Indices"],
  ["ES", "S&P 500 futures", 710_200, 0.19, "Index futures"],
  ["LCO", "Brent crude oil", 8_454, -6.25, "Commodities"],
  ["CL", "WTI crude oil", 7_695, -6.06, "Commodities"],
  ["EUR/USD", "Euro / US dollar", 110, 0.26, "Currencies"],
  ["ETH/USD", "Ethereum", 324_180, -0.94, "Crypto"],
  ["UST10", "US Treasury 10Y", 9_782, 0.12, "Bonds"],
  ["GLOBAL", "Global equity fund", 12_475, 0.42, "Funds"],
  ["NDX", "Nasdaq 100", 2_633_060, 0.61, "Indices"],
  ["FCHI", "CAC 40", 823_029, -0.37, "Indices"],
  ["FTSE", "FTSE 100", 932_875, 0.22, "Indices"],
  ["DAX", "DAX", 2_415_086, -0.18, "Indices"],
  ["NQ", "Nasdaq 100 futures", 2_650_225, 0.44, "Index futures"],
  ["YM", "Dow futures", 4_908_700, -0.11, "Index futures"],
  ["GC", "Gold futures", 375_340, 0.2, "Gold"],
  ["XAG", "Silver", 4_385, 1.71, "Commodities"],
  ["NG", "Natural gas", 381, -0.75, "Commodities"],
  ["GBP/USD", "British pound / US dollar", 134, 0.15, "Currencies"],
  ["AUD/USD", "Australian dollar / US dollar", 66, -0.34, "Currencies"],
  ["SOL/USD", "Solana", 5_287, -0.53, "Crypto"],
  ["XRP/USD", "XRP", 72, 0.22, "Crypto"],
  ["UST2", "US Treasury 2Y", 9_964, 0.09, "Bonds"],
  ["BUND10", "German government bond", 10_115, -0.14, "Bonds"],
  ["INCOME", "Global income fund", 10_820, 0.16, "Funds"],
  ["CASH", "Money market fund", 10_015, 0.04, "Funds"],
] as const;
const extraQuotes = samples.map(([ticker, name, price, change, exchange]) => ({
  ticker,
  name,
  price,
  change,
  exchange,
  currency: "USD" as const,
}));
const lookup = (ticker: string): Quote | undefined =>
  assetByTicker(ticker) ?? extraQuotes.find((quote) => quote.ticker === ticker);
const sectionTickers: Record<Exclude<Category, "Stocks" | "ETFs">, string[]> = {
  Popular: ["BTC/USD", "NVDA", "XAU", "LCO", "SPX", "CL", "EMAAR", "DJI", "EUR/USD"],
  Indices: ["SPX", "DJI", "NDX", "FCHI", "FTSE", "DAX"],
  "Index futures": ["ES", "NQ", "YM"],
  Commodities: ["XAU", "LCO", "CL", "XAG", "NG"],
  Gold: ["XAU", "GC", "GLD", "IAU"],
  Currencies: ["EUR/USD", "GBP/USD", "AUD/USD"],
  Crypto: ["BTC/USD", "ETH/USD", "SOL/USD", "XRP/USD"],
  Bonds: ["UST10", "UST2", "BUND10"],
  Funds: ["GLOBAL", "INCOME", "CASH"],
};

const stories = [
  [
    "Market snapshot",
    "What to watch across stocks, commodities and currencies",
    "Compare the moves across different assets before reading too much into one session.",
  ],
  [
    "Digital assets",
    "Bitcoin and the wider risk market",
    "Check whether other risk assets are moving in the same direction. Short-term prices can diverge.",
  ],
  [
    "Trading calendar",
    "How upcoming events can affect liquidity",
    "Major releases can change trading conditions and widen spreads.",
  ],
] as const;
const newsPhotos = [
  "/pro-news-market.jpg",
  "/pro-news-bitcoin.jpg",
  "/pro-news-oil.jpg",
  "/pro-news-gold.jpg",
];
const newsRows = [
  ...stories,
  [
    "Commodities",
    "Gold and energy move in different directions",
    "The example compares the drivers behind two commodity moves.",
  ],
] as const;
const notes = [
  [
    "Market structure",
    "Compare the latest move with the wider range",
    "A rise within a recent range can tell a different story from a move beyond that range.",
  ],
  [
    "Portfolio review",
    "Check overlap before adding a position",
    "Holdings that move together can increase concentration even when their names are different.",
  ],
] as const;
const quoteDelta = (quote: Quote) =>
  Math.round(quote.price - quote.price / (1 + quote.change / 100));
const number = new Intl.NumberFormat("en-AE", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const pretty = (cents: number) => number.format(cents / 100);

export function ProMarketDesk() {
  const t = useCopy();
  const wallet = useWallet();
  const updateWallet = useAppStore((state) => state.updateWallet);
  const date = useAppStore((state) => state.demoNow);
  const locked = useAppStore((state) => state.locked);
  const [navHost, setNavHost] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setNavHost(document.getElementById("app-content")?.parentElement ?? null);
  }, []);
  const put = useAppStore((state) => state.patchMoneyProfile);
  const alerts = useAppStore((state) => state.moneyProfiles[state.story]?.workspaceAlerts);
  const [section, setSection] = useState<(typeof tabs)[number][0]>("Markets");
  const [category, setCategory] = useState<Category>("Popular");
  const [slide, setSlide] = useState<"next" | "previous">("next");
  const [assetSlide, setAssetSlide] = useState<"next" | "previous">("next");
  const marketRail = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const marketScroll = useRef(0);
  const [active, setActive] = useState<Quote>();
  const [assetTab, setAssetTab] = useState<AssetTab>("Overview");
  const [ticket, setTicket] = useState<"Buy" | "Sell">();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const allQuotes = [...assets, ...extraQuotes];
  const rows =
    section === "Watchlist"
      ? wallet.watchlist.flatMap((id) => lookup(id) ?? [])
      : category === "Stocks" || category === "ETFs"
        ? assets.filter((asset) => asset.kind === category).slice(0, 10)
        : sectionTickers[category].flatMap((id) => lookup(id) ?? []);
  const scroll = (position = 0) => {
    requestAnimationFrame(() =>
      document.getElementById("app-content")?.scrollTo({ top: position }),
    );
  };
  const chooseCategory = (item: Category) => {
    setSlide(categories.indexOf(item) < categories.indexOf(category) ? "previous" : "next");
    setCategory(item);
    scroll();
  };
  useEffect(() => {
    marketRail.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({
      inline: "nearest",
      block: "nearest",
    });
  }, [category]);
  const open = (quote: Quote) => {
    marketScroll.current = document.getElementById("app-content")?.scrollTop ?? 0;
    setSearchOpen(false);
    setActive(quote);
    setAssetTab("Overview");
    scroll();
  };
  const backToMarket = () => {
    setActive(undefined);
    scroll(marketScroll.current);
  };
  const showAssetTab = (next: AssetTab) => {
    setAssetSlide(assetTabs.indexOf(next) < assetTabs.indexOf(assetTab) ? "previous" : "next");
    setAssetTab(next);
    scroll();
  };
  const nav = (
    <nav className="pro-desk-nav" inert={locked} aria-label={t("Pro workspace sections")}>
      {tabs.map(([item, Icon]) => (
        <button
          key={item}
          type="button"
          aria-pressed={section === item}
          onClick={() => {
            setActive(undefined);
            setSection(item);
            scroll();
          }}
        >
          <Icon size={19} aria-hidden="true" />
          <span>{t(item)}</span>
        </button>
      ))}
    </nav>
  );
  return (
    <Screen
      title={active ? "Instrument" : "Markets Pro"}
      {...(active ? {} : { back: root + "/invest-modes" })}
      className="money-profile-screen investment-next market-workspace trading-desk pro-market-desk"
    >
      {active ? (
        <ProInstrument
          key={active.ticker}
          quote={active}
          date={date}
          activeTab={assetTab}
          changeTab={showAssetTab}
          slide={assetSlide}
          back={backToMarket}
          showTicket={setTicket}
          watched={wallet.watchlist.includes(active.ticker)}
          toggleWatch={() =>
            updateWallet({
              watchlist: wallet.watchlist.includes(active.ticker)
                ? wallet.watchlist.filter((id) => id !== active.ticker)
                : [...wallet.watchlist, active.ticker],
            })
          }
          saveAlert={(value) => put({ workspaceAlerts: { ...alerts, [active.ticker]: value } })}
        />
      ) : (
        <>
          <div className="pro-desk-toolbar">
            <span>
              {t("Demo quotes")} · {date}
            </span>
            <Button variant="secondary" onClick={() => setSearchOpen((visible) => !visible)}>
              {t("Search")}
            </Button>
          </div>
          {searchOpen && (
            <section className="market-chart-card" aria-label={t("Search instruments")}>
              <label className="money-profile-field">
                {t("Instrument name or ticker")}
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.currentTarget.value)}
                />
              </label>
              <QuoteRows
                rows={allQuotes
                  .filter((quote) =>
                    `${quote.name} ${quote.ticker}`
                      .toLowerCase()
                      .includes(query.trim().toLowerCase()),
                  )
                  .slice(0, 6)}
                open={open}
              />
            </section>
          )}
          {section === "Markets" && (
            <>
              <div
                className="pro-category-rail pro-market-rail market-chips"
                ref={marketRail}
                aria-label={t("Market categories")}
              >
                {categories.map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={category === item}
                    onClick={() => chooseCategory(item)}
                  >
                    {t(item)}
                  </button>
                ))}
              </div>
              <div
                className="pro-market-content"
                onTouchStart={(event) => {
                  const point = event.touches[0];
                  touch.current =
                    event.touches.length === 1 && point
                      ? { x: point.clientX, y: point.clientY }
                      : null;
                }}
                onTouchCancel={() => {
                  touch.current = null;
                }}
                onTouchEnd={(event) => {
                  const origin = touch.current;
                  touch.current = null;
                  const point = event.changedTouches[0];
                  if (!origin || !point) return;
                  const dx = point.clientX - origin.x;
                  const dy = point.clientY - origin.y;
                  if (Math.abs(dx) < 48 || Math.abs(dx) <= Math.abs(dy) * 1.4) return;
                  const rtl = event.currentTarget.closest('[dir="rtl"]');
                  const next =
                    categories[categories.indexOf(category) + (dx < 0 !== Boolean(rtl) ? 1 : -1)];
                  if (next) chooseCategory(next);
                }}
              >
                <div key={category} className="pro-panel-slide" data-slide={slide}>
                  <div className="pro-trade-actions">
                    <Button onClick={() => setTicket("Buy")}>
                      <ArrowUpRight size={17} aria-hidden="true" />
                      {t("Buy")}
                    </Button>
                    <Button onClick={() => setTicket("Sell")}>
                      <ArrowDownLeft size={17} aria-hidden="true" />
                      {t("Sell")}
                    </Button>
                  </div>
                  <QuoteRows rows={rows} open={open} />
                  <BrokerCards />
                </div>
              </div>
            </>
          )}
          {section === "News" && (
            <EditorialFeed title="Market news" rows={newsRows} photos={newsPhotos} />
          )}
          {section === "Watchlist" && (
            <>
              <h2>{t("Your watchlist")}</h2>
              <QuoteRows rows={rows} open={open} />
              {!rows.length && (
                <p className="fs-muted">{t("Open an instrument and tap the star to save it.")}</p>
              )}
            </>
          )}
        </>
      )}
      <Sheet
        title={ticket === "Sell" ? "Simulated sell ticket" : "Simulated buy ticket"}
        open={Boolean(ticket)}
        onOpenChange={(openSheet) => {
          if (!openSheet) setTicket(undefined);
        }}
      >
        <p>{t("This is an order preview. No trade will be placed.")}</p>
        <QuoteRows
          rows={rows.slice(0, 3)}
          open={(quote) => {
            setTicket(undefined);
            open(quote);
            setAssetTab("Chart");
          }}
        />
      </Sheet>
      {navHost &&
        createPortal(
          <div className="pro-desk-dock" inert={locked}>
            {!active && section === "Markets" && (
              <Action className="pro-guidance-link" to={root + "/support-type"}>
                {t("Get guided support")}
              </Action>
            )}
            {nav}
          </div>,
          navHost,
        )}
    </Screen>
  );
}

function QuoteRows({ rows, open }: { rows: Quote[]; open: (quote: Quote) => void }) {
  const t = useCopy();
  return (
    <ul className="pro-quotes">
      {rows.map((quote) => (
        <li key={quote.ticker}>
          <button type="button" onClick={() => open(quote)}>
            <span>
              <strong>{quote.name}</strong>
              <small>
                <bdi dir="ltr">
                  {quote.ticker} · {quote.exchange}
                </bdi>{" "}
                · <span className="pro-quote-label">{t("Demo quote")}</span>
              </small>
            </span>
            <span>
              <AmountText value={quote.price} currency={quote.currency} />
              <small data-up={quote.change >= 0}>
                <bdi dir="ltr">
                  {pretty(quoteDelta(quote))} · {signedPercent(quote.change)}
                </bdi>
              </small>
            </span>
            <span className="sr-only">{t("Open instrument")}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function BrokerCards() {
  const t = useCopy();
  return (
    <section className="pro-brokers">
      <h2>{t("Broker examples")}</h2>
      <p className="fs-muted">{t("Demo comparison")}</p>
      {["Capital.com", "eToro", "Kraken Pro"].map((name) => (
        <details className="market-chart-card" key={name}>
          <summary>{name}</summary>
          <p>{t("Compare fees, market access and account terms before opening an account.")}</p>
        </details>
      ))}
    </section>
  );
}

function EditorialFeed({
  title,
  rows,
  photos,
}: {
  title: string;
  rows: readonly (readonly [string, string, string])[];
  photos?: string[];
}) {
  const t = useCopy();
  return (
    <section className="pro-editorial">
      <h2>{t(title)}</h2>
      {rows.map(([label, headline, body], index) => (
        <details key={headline} className="market-chart-card">
          <summary>
            <small>
              {t(label)} · {t(title === "Analyst notes" ? "Fictional" : "Demo")}
            </small>
            <span className="pro-news-headline">
              {photos?.[index] && <img src={photos[index]} alt="" loading="lazy" />}
              <strong>{t(headline)}</strong>
            </span>
          </summary>
          <p>{t(body)}</p>
        </details>
      ))}
    </section>
  );
}

function ProInstrument({
  quote,
  date,
  activeTab,
  changeTab,
  slide,
  back,
  showTicket,
  watched,
  toggleWatch,
  saveAlert,
}: {
  quote: Quote;
  date: string;
  activeTab: AssetTab;
  changeTab: (tab: AssetTab) => void;
  slide: "next" | "previous";
  back: () => void;
  showTicket: (side: "Buy" | "Sell") => void;
  watched: boolean;
  toggleWatch: () => void;
  saveAlert: (value: number) => void;
}) {
  const t = useCopy();
  const [range, setRange] = useState<ChartRange>("1D");
  const assetRail = useRef<HTMLElement>(null);
  useEffect(() => {
    assetRail.current
      ?.querySelector('[aria-pressed="true"]')
      ?.scrollIntoView({ inline: "nearest", block: "nearest" });
  }, [activeTab]);
  const [days, setDays] = useState(7);
  const [expanded, setExpanded] = useState(false);
  const [target, setTarget] = useState("");
  const [alertOpen, setAlertOpen] = useState(false);
  const [savedTarget, setSavedTarget] = useState<number>();
  const [venueCurrency, setVenueCurrency] = useState(quote.currency);
  const allDays = priceSeries({
    seed: quote.ticker,
    date,
    range: "1Y",
    finalValue: quote.price,
    dayMovement: quoteDelta(quote),
  });
  const candles = allDays.slice(1).map((point, index) => {
    const open = allDays[index]?.value ?? point.value;
    const spread = Math.max(1, Math.round(point.value * (0.002 + (index % 5) * 0.0004)));
    return {
      time: point.time,
      close: point.value,
      open,
      high: Math.max(open, point.value) + spread,
      low: Math.min(open, point.value) - spread,
      volume: (Math.abs(point.value - open) + spread) * (10 + (index % 8)),
    };
  });
  const latest = candles.at(-1)!;
  const prior = candles.at(-2) ?? latest;
  const pivot = (prior.high + prior.low + prior.close) / 3;
  const spread = prior.high - prior.low;
  const pivotLevels = [
    ["R3", prior.high + 2 * (pivot - prior.low), pivot + spread],
    ["R2", pivot + spread, pivot + spread * 0.618],
    ["R1", 2 * pivot - prior.low, pivot + spread * 0.382],
    ["Pivot", pivot, pivot],
    ["S1", 2 * pivot - prior.high, pivot - spread * 0.382],
    ["S2", pivot - spread, pivot - spread * 0.618],
    ["S3", prior.low - 2 * (prior.high - pivot), pivot - spread],
  ] as const;
  const ema = (period: number) =>
    allDays.reduce(
      (average, day) => average + (2 / (period + 1)) * (day.value - average),
      allDays[0]!.value,
    );
  const deltas = candles.slice(-14).map(({ close, open }) => close - open);
  const gains = deltas.reduce((sum, value) => sum + Math.max(0, value), 0);
  const losses = deltas.reduce((sum, value) => sum + Math.max(0, -value), 0);
  const rsi = gains + losses ? (100 * gains) / (gains + losses) : 50;
  const dates = candles.slice(-days);
  const dateLabel = (time: number) => new Date(time).toISOString().slice(0, 10);
  return (
    <>
      <header className="pro-instrument-header">
        <Button variant="text" onClick={back}>
          {t("Back to markets")}
        </Button>
        <div className="market-instrument">
          <div>
            <h2>{quote.name}</h2>
            <p>
              {quote.ticker} · {quote.exchange}
            </p>
          </div>
          <button
            type="button"
            aria-label={t("Set price alert")}
            onClick={() => {
              setAlertOpen(!alertOpen);
              setTarget(String(quote.price / 100));
            }}
          >
            <Bell size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={t(watched ? "Remove from watchlist" : "Add to watchlist")}
            aria-pressed={watched}
            onClick={toggleWatch}
          >
            <Star size={20} weight={watched ? "fill" : "regular"} aria-hidden="true" />
          </button>
        </div>
        <div className="pro-instrument-price">
          <AmountText value={quote.price} currency={quote.currency} />
          <bdi dir="ltr" data-up={quote.change >= 0}>
            {signedPercent(quote.change)}
          </bdi>
        </div>
        <p className="fs-muted">
          {t("Demo quote")} · {date}
        </p>
        {alertOpen && (
          <form
            className="market-alert-form"
            onSubmit={(event) => {
              event.preventDefault();
              const amount = Math.round(Number(target) * 100);
              if (!Number.isSafeInteger(amount) || amount <= 0) return;
              saveAlert(amount);
              setSavedTarget(amount);
              setTarget("");
              setAlertOpen(false);
            }}
          >
            <label className="money-profile-field">
              <span>
                {t("Target price")}
                {quote.currency === "AED" && (
                  <>
                    {" "}
                    <Dirham />
                    <span className="sr-only"> {t("UAE dirhams")}</span>
                  </>
                )}
              </span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={target}
                onChange={(event) => setTarget(event.currentTarget.value)}
              />
            </label>
            <Button type="submit">{t("Save alert")}</Button>
          </form>
        )}
        {savedTarget !== undefined && (
          <p role="status">
            {t("Demo alert saved")} · <AmountText value={savedTarget} currency={quote.currency} />
          </p>
        )}
      </header>
      <nav
        ref={assetRail}
        className="market-chips pro-category-rail pro-asset-rail"
        aria-label={t("Instrument sections")}
      >
        {assetTabs.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={activeTab === item}
            onClick={() => changeTab(item)}
          >
            {t(item)}
          </button>
        ))}
      </nav>
      <div key={activeTab} className="pro-asset-content pro-panel-slide" data-slide={slide}>
        {(activeTab === "Overview" || activeTab === "Chart") && (
          <section className="pro-chart-surface">
            <PriceChart quote={quote} date={date} range={range} />
            <ChartControls range={range} changeRange={setRange} />
            <Button variant="secondary" onClick={() => setExpanded(true)}>
              {t("Expand chart")}
            </Button>
          </section>
        )}
        {activeTab === "Overview" && (
          <>
            <div className="pro-trade-actions">
              <Button onClick={() => showTicket("Buy")}>
                <ArrowUpRight size={17} aria-hidden="true" />
                {t("Buy")}
              </Button>
              <Button onClick={() => showTicket("Sell")}>
                <ArrowDownLeft size={17} aria-hidden="true" />
                {t("Sell")}
              </Button>
            </div>
            <DataTable
              title="Key statistics"
              heads={["Statistic", "Value"]}
              rows={[
                ["Day range", `${pretty(latest.low)} – ${pretty(latest.high)}`],
                [
                  "52-week range",
                  `${pretty(Math.min(...candles.map((day) => day.low)))} – ${pretty(Math.max(...candles.map((day) => day.high)))}`,
                ],
                ["Previous close", pretty(prior.close)],
                ["Simulated volume", number.format(latest.volume)],
              ]}
            />
            <EditorialFeed title="Latest news" rows={stories.slice(0, 2)} />
            <section className="market-chart-card">
              <h2>{t("Technical snapshot")}</h2>
              <p className="fs-muted">{t("Demo prices")}</p>
              <dl className="desk-chart-facts">
                <div>
                  <dt>RSI (14)</dt>
                  <dd>{rsi.toFixed(1)}</dd>
                </div>
                <div>
                  <dt>{t("Pivot")}</dt>
                  <dd>{pretty(pivot)}</dd>
                </div>
                <div>
                  <dt>{t("Day change")}</dt>
                  <dd data-up={quote.change >= 0}>
                    <bdi dir="ltr">{signedPercent(quote.change)}</bdi>
                  </dd>
                </div>
              </dl>
              <Button variant="secondary" onClick={() => changeTab("Technicals")}>
                {t("View technicals")}
              </Button>
              <Button variant="secondary" onClick={() => changeTab("Chart")}>
                {t("Open chart")}
              </Button>
            </section>
          </>
        )}
        {activeTab === "Technicals" && (
          <>
            <p className="fs-muted">{t("Illustrative indicators calculated from demo prices.")}</p>
            <DataTable
              title="Pivot points"
              heads={["Level", "Classic", "Fibonacci"]}
              rows={pivotLevels.map(([level, classic, fibonacci]) => [
                level,
                pretty(classic),
                pretty(fibonacci),
              ])}
            />
            <DataTable
              title="Moving averages"
              heads={["Period", "Simple", "Exponential"]}
              rows={[5, 10, 20, 50, 100, 200].map((period) => [
                `MA${period}`,
                pretty(
                  allDays.slice(-period).reduce((sum, point) => sum + point.value, 0) / period,
                ),
                pretty(ema(period)),
              ])}
            />
            <DataTable
              title="Technical indicators"
              heads={["Indicator", "Value", "Reading"]}
              rows={[
                [
                  "RSI (14)",
                  rsi.toFixed(2),
                  rsi > 70 ? "Above 70" : rsi < 30 ? "Below 30" : "30–70",
                ],
                [
                  "MACD (12, 26)",
                  pretty(ema(12) - ema(26)),
                  ema(12) >= ema(26) ? "Positive" : "Negative",
                ],
                ["Session range", pretty(latest.high - latest.low), "High minus low"],
              ]}
            />
          </>
        )}
        {activeTab === "News" && (
          <EditorialFeed title="Instrument news" rows={newsRows} photos={newsPhotos} />
        )}
        {activeTab === "Analysis" && <EditorialFeed title="Analyst notes" rows={notes} />}
        {activeTab === "Historical data" && (
          <>
            <label className="money-profile-field">
              {t("Period")}
              <select value={days} onChange={(event) => setDays(Number(event.currentTarget.value))}>
                <option value="7">{t("Last 7 days")}</option>
                <option value="30">{t("Last 30 days")}</option>
                <option value="90">{t("Last 90 days")}</option>
              </select>
            </label>
            <DataTable
              title="Daily history"
              heads={["Date", "Close", "Open", "High", "Low", "Change"]}
              rows={[...dates]
                .reverse()
                .map((day) => [
                  dateLabel(day.time),
                  pretty(day.close),
                  pretty(day.open),
                  pretty(day.high),
                  pretty(day.low),
                  <bdi dir="ltr">{signedPercent((day.close / day.open - 1) * 100)}</bdi>,
                ])}
            />
          </>
        )}
        {activeTab === "Markets" && (
          <>
            <label className="money-profile-field">
              {t("Quote currency")}
              <select
                value={venueCurrency}
                onChange={(event) =>
                  setVenueCurrency(event.currentTarget.value === "AED" ? "AED" : "USD")
                }
              >
                <option value="USD">USD</option>
                <option value="AED">AED</option>
              </select>
            </label>
            <p className="fs-muted">{t("Illustrative venues and conversion.")}</p>
            <DataTable
              title="Venue comparison"
              heads={["Venue", "Price", "Volume"]}
              rows={["Example market A", "Example market B", "Example market C"].map(
                (venue, index) => [
                  venue,
                  <AmountText
                    value={Math.round(
                      quote.price *
                        (quote.currency === venueCurrency
                          ? 1
                          : venueCurrency === "AED"
                            ? 3.6725
                            : 1 / 3.6725) *
                        (1 + index * 0.0004),
                    )}
                    currency={venueCurrency}
                  />,
                  number.format(latest.volume / (index + 1)),
                ],
              )}
            />
            <BrokerCards />
          </>
        )}
      </div>
      <Sheet title="Expanded chart" open={expanded} onOpenChange={setExpanded} full>
        <div className="pro-expanded-chart">
          <h2>
            {quote.name} · {range}
          </h2>
          <ChartControls range={range} changeRange={setRange} />
          <PriceChart quote={quote} date={date} range={range} />
        </div>
      </Sheet>
    </>
  );
}

function DataTable({
  title,
  heads,
  rows,
}: {
  title: string;
  heads: string[];
  rows: [string, ...ReactNode[]][];
}) {
  const t = useCopy();
  return (
    <section className="pro-data">
      <h2>{t(title)}</h2>
      <p className="fs-muted">{t("Demo data")}</p>
      <div className="pro-table-scroll" tabIndex={0}>
        <table>
          <thead>
            <tr>
              {heads.map((head) => (
                <th key={head} scope="col">
                  {t(head)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, ...values]) => (
              <tr key={name}>
                <th scope="row">{t(name ?? "")}</th>
                {values.map((value, index) => (
                  <td key={index}>{typeof value === "string" ? t(value) : value}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function ChartControls({
  range,
  changeRange,
}: {
  range: ChartRange;
  changeRange: (range: ChartRange) => void;
}) {
  const t = useCopy();
  return (
    <div className="market-chips" aria-label={t("Chart period")}>
      {chartRanges.map((item) => (
        <button
          key={item}
          type="button"
          aria-pressed={range === item}
          onClick={() => changeRange(item)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

function PriceChart({ quote, date, range }: { quote: Quote; date: string; range: ChartRange }) {
  const t = useCopy();
  const points = priceSeries({
    seed: quote.ticker,
    date,
    range,
    finalValue: quote.price,
    dayMovement: quoteDelta(quote),
  });
  const geometry = chartGeometry(points, 320, 130);
  const volume = points.slice(-36).map((point, index, list) => {
    const difference = point.value - (list[index - 1]?.value ?? point.value);
    return { difference, size: Math.abs(difference) + quote.price * 0.0002 };
  });
  const max = Math.max(1, ...volume.map(({ size }) => size));
  return (
    <div className="pro-price-chart">
      <span className="fs-muted">{t("Demo prices")}</span>
      <svg
        viewBox="0 0 320 130"
        preserveAspectRatio="none"
        role="img"
        aria-label={t("Simulated price series")}
      >
        <path d={geometry.fill} fill="currentColor" opacity=".14" />
        <path
          d={geometry.stroke}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span className="fs-muted">{t("Simulated volume")}</span>
      <div className="pro-volume" aria-hidden="true">
        {volume.map(({ difference, size }, index) => (
          <i key={index} data-up={difference >= 0} style={{ height: `${(size / max) * 100}%` }} />
        ))}
      </div>
    </div>
  );
}
