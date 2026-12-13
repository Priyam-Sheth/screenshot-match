import { useState } from "react";
import { useLocation, useNavigate, useRouter } from "@tanstack/react-router";
import { MagnifyingGlass } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { Compass } from "@phosphor-icons/react/dist/csr/Compass";
import { Star } from "@phosphor-icons/react/dist/csr/Star";
import { useReducedMotion } from "framer-motion";
import * as motion from "framer-motion/m";
import { FaceDialog } from "@/components/layouts/app-device";
import {
  AmountText,
  Button,
  Chip,
  Group,
  IconButton,
  ListRow,
  SegmentedControl,
  Sheet,
  Skeleton,
  SuccessCheck,
  SwipeToConfirm,
} from "@/components/ui/app-kit";
import { aedPrice, assetByTicker, assets, type Asset, type Transaction } from "@/data/app-demo";
import { percentOf, rateText } from "@/lib/format/percent";
import { priceSeries } from "@/lib/chart-series";
import { exampleFeeRates } from "@/data/scenarios";
import { useCopy, useLanguage } from "@/i18n/language";
import { uaeTime } from "@/lib/uae-dates";
import { goldShareOf, goldTicker, gramLabel } from "@/lib/gold";
import { firstFundStep } from "@/lib/money-profile/rules";
import { holdingsValue, orderQuote, orderValue, useAppStore, useWallet } from "@/state/store";
import { AccountChart } from "./chart";
import { FeeAmount, Performance } from "./percent-display";
import { Sparkline } from "./sparkline";
import { BrandLogo } from "./brand-logo";
import { InvestmentSortMenu, type InvestmentSort } from "./investment-sort";
import {
  Action,
  DetailLine,
  Empty,
  IllustrativeNote,
  Info,
  Keypad,
  NumberField,
  Screen,
} from "./shared";

const holdingsTabs = ["Holdings", "Savings plans", "Watchlist"] as const;
const searchFilters = ["All", "Stocks", "ETFs", "Halal", "Gold"] as const;

function assetVolatility(asset: Asset) {
  if (asset.kind === "Gold") return 0.18;
  if (asset.kind === "ETFs") return 0.15;
  return ["NVDA", "TSLA", "AMD"].includes(asset.ticker) ? 0.52 : 0.29;
}

function AssetRow({
  asset,
  onOpen,
  spark = false,
}: {
  asset: Asset;
  onOpen?: () => void;
  spark?: boolean;
}) {
  const movement = Math.round((asset.price * asset.change) / 100);
  return (
    <ListRow
      title={asset.name}
      subtitle={`${asset.ticker} · ${asset.exchange}`}
      leading={<BrandLogo brand={asset.ticker} stock />}
      trailing={
        <div className={spark ? "fs-market-row" : undefined}>
          {spark && <Sparkline seed={asset.ticker} value={asset.price} movement={movement} />}
          <div className="fs-market-amounts">
            <AmountText value={asset.price} currency={asset.currency} />
            <Performance
              amount={movement}
              base={asset.price - movement}
              currency={asset.currency}
              period="Today"
              marketQuote
            />
          </div>
        </div>
      }
      to={`/app/invest/asset/${asset.ticker}`}
      onClick={onOpen}
      arrow={false}
    />
  );
}
function Allocation() {
  const t = useCopy();
  const wallet = useWallet();
  const kinds = ["Stocks", "ETFs", "Gold", "Managed"] as const;
  const colors = ["#191919", "#4d555e", "#8a7047", "#839082"];
  const amounts = kinds
    .map((kind, index) => ({
      kind,
      color: colors[index],
      value:
        kind === "Managed"
          ? wallet.managedBalance
          : wallet.holdings
              .filter((item) => assetByTicker(item.ticker)?.kind === kind)
              .reduce((sum, item) => sum + orderValue(item), 0),
    }))
    .filter(({ value }) => value > 0);
  const total = amounts.reduce((sum, { value }) => sum + value, 0);
  if (!total) return null;
  const description = amounts.map(
    ({ kind, value }) => `${t(kind)} ${rateText(percentOf(value, total))}`,
  );
  return (
    <div className="fs-block">
      <div className="fs-allocation" role="img" aria-label={description.join(", ")}>
        {amounts.map(({ kind, value, color }) => (
          <span key={kind} style={{ flex: value, background: color }} />
        ))}
      </div>
      <ul className="fs-legend">
        {description.map((item, index) => (
          <li key={item}>
            <span aria-hidden="true" style={{ background: amounts[index]?.color }} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
export function Invest() {
  const t = useCopy();
  const wallet = useWallet();
  const fundContribution =
    wallet.draft.grow - goldShareOf(wallet.draft.grow, wallet.goldAllocation);
  const hidden = useAppStore((state) => state.hiddenAmounts);
  const reduce = useAppStore((state) => state.reduceMotion);
  const systemReduced = useReducedMotion();
  const animateShared = !reduce && !systemReduced;
  const [tab, setTab] = useState<(typeof holdingsTabs)[number]>("Holdings");
  const hasSavedProfile = useAppStore((state) => Boolean(state.moneyProfiles[state.story]?.saved));
  const [recommendationsOpen, setRecommendationsOpen] = useState(false);
  const [sort, setSort] = useState<InvestmentSort>("Value");
  const positions = wallet.holdings
    .map((item) => ({
      ...item,
      asset: assetByTicker(item.ticker)!,
      value: orderValue(item),
      change: item.cost ? (orderValue(item) / item.cost - 1) * 100 : 0,
    }))
    .sort((a, b) =>
      sort === "Name"
        ? a.asset.name.localeCompare(b.asset.name)
        : sort === "Return"
          ? b.change - a.change
          : b.value - a.value,
    );
  return (
    <Screen
      title="Invest"
      inbox
      actions={
        <>
          <IconButton
            label="Search investments"
            to="/app/invest/search"
            state={{ searchOrigin: "/app/invest" }}
          >
            <MagnifyingGlass />
          </IconButton>
          <Sheet
            title="Recommendations"
            description="Answer a few questions about your goals, finances and comfort with risk. Your answers help us suggest options that fit you."
            open={recommendationsOpen}
            onOpenChange={setRecommendationsOpen}
            trigger={
              <Button variant="secondary" className="invest-recommendations">
                <Compass aria-hidden="true" />
                {t("Recommendations")}
              </Button>
            }
          >
            <p className="fs-muted">
              {t("Suggestions are illustrative. Investment outcomes are not guaranteed.")}
            </p>
            <div className="fs-actions">
              <Action to="/app/profile/money-profile">Continue</Action>
              <Button variant="secondary" onClick={() => setRecommendationsOpen(false)}>
                {t("Cancel")}
              </Button>
            </div>
          </Sheet>
        </>
      }
    >
      <AccountChart
        value={holdingsValue(wallet)}
        movement={6291}
        label="Portfolio value"
        volatility={0.1}
        portfolio
        roll
      />
      <p className="fs-muted">{t("Past performance isn't a guide to the future.")}</p>
      <SegmentedControl
        label="Investment views"
        options={holdingsTabs}
        value={tab}
        onChange={setTab}
      />
      {tab === "Holdings" && (
        <>
          <Allocation />
          <InvestmentSortMenu sort={sort} onChange={setSort} />
          <Group>
            {wallet.managedBalance > 0 && (
              <ListRow
                title="Managed portfolio"
                subtitle={
                  <>
                    {t(wallet.managed?.risk ?? "Grow")} ·{" "}
                    <FeeAmount
                      amount={Math.round(fundContribution * exampleFeeRates.annualFund)}
                      base={fundContribution}
                      annualRate={exampleFeeRates.annualFund * 100}
                    />
                  </>
                }
                trailing={<AmountText value={wallet.managedBalance} roll />}
                to="/app/profile/money-profile"
              />
            )}
            {positions.map(({ asset, units, value, cost }) => (
              <ListRow
                key={asset.ticker}
                title={
                  <motion.span
                    {...(animateShared ? { layoutId: `asset-${asset.ticker}-name` } : {})}
                  >
                    {t(asset.name)}
                  </motion.span>
                }
                subtitle={
                  asset.ticker === goldTicker ? (
                    <bdi>{hidden ? "••••" : t("{grams} g", { grams: gramLabel(units) })}</bdi>
                  ) : (
                    t("{shares} shares", { shares: units.toFixed(4) })
                  )
                }
                leading={<BrandLogo brand={asset.ticker} stock shared={animateShared} />}
                trailing={
                  <div className="fs-market-row">
                    <Sparkline
                      seed={asset.ticker}
                      value={value}
                      movement={Math.round((value * asset.change) / 100)}
                      {...(asset.ticker === goldTicker ? { tone: "gold" as const } : {})}
                    />
                    <div className="fs-market-amounts">
                      <motion.span
                        {...(animateShared ? { layoutId: `asset-${asset.ticker}-price` } : {})}
                      >
                        <AmountText value={value} roll />
                      </motion.span>
                      <Performance amount={value - cost} base={cost} period="All time" />
                    </div>
                  </div>
                }
                to={`/app/invest/asset/${asset.ticker}`}
                arrow={false}
              />
            ))}
          </Group>
          {!positions.some(({ ticker }) => ticker === goldTicker) && (
            <Action to="/app/invest/asset/XAU" secondary>
              {t("See gold")}
            </Action>
          )}
          {!positions.length && (
            <Empty text="No holdings yet." action="Find an investment" to="/app/invest/search" />
          )}
        </>
      )}
      {tab === "Savings plans" && (
        <>
          <Group>
            {wallet.savings.map((item) => (
              <ListRow
                key={item.ticker}
                title={assetByTicker(item.ticker)?.name ?? item.ticker}
                leading={<BrandLogo brand={item.ticker} stock />}
                subtitle={
                  <>
                    <AmountText value={item.amount} /> · {t("Every 28th")}
                  </>
                }
                trailing={
                  <span className="fs-muted">{t(item.paused ? "Paused" : "Next: 28 Jan")}</span>
                }
                to={`/app/invest/savings/${item.ticker}`}
              />
            ))}
          </Group>
          {!wallet.savings.length && (
            <Empty text="No savings plans." action="Find an investment" to="/app/invest/search" />
          )}
        </>
      )}
      {tab === "Watchlist" && (
        <Group>
          {wallet.watchlist
            .map(assetByTicker)
            .map((asset) => (asset ? <AssetRow key={asset.ticker} asset={asset} spark /> : null))}
        </Group>
      )}
      <Group title="Managed for you">
        <ListRow
          title="Get a portfolio matched to you"
          subtitle={
            hasSavedProfile
              ? "See a starting allocation based on your saved profile."
              : "Not sure what to pick?"
          }
          to={
            hasSavedProfile
              ? "/app/profile/money-profile/starter-portfolio"
              : "/app/profile/money-profile"
          }
        />
      </Group>
    </Screen>
  );
}
export function Search({ initialFilter }: { initialFilter?: (typeof searchFilters)[number] } = {}) {
  const t = useCopy();
  const [query, setQuery] = useState("");
  const [selectedFilter, setFilter] = useState<(typeof searchFilters)[number] | null>(null);
  const wallet = useWallet();
  const filter = selectedFilter ?? initialFilter ?? (wallet.halalInvesting ? "Halal" : "All");
  const locked = useAppStore((state) => state.locked);
  const router = useRouter();
  const origin = useLocation({ select: (location) => location.state.searchOrigin });
  const results = assets.filter(
    (asset) =>
      (filter === "All" || (filter === "Halal" ? asset.halal : asset.kind === filter)) &&
      (!initialFilter || selectedFilter !== null || !wallet.halalInvesting || asset.halal) &&
      `${asset.name} ${asset.ticker}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const remember = (ticker: string) => {
    useAppStore.getState().updateWallet({
      recentSearches: [ticker, ...wallet.recentSearches.filter((item) => item !== ticker)].slice(
        0,
        5,
      ),
    });
  };
  return (
    <Screen title="Invest" back={origin ?? "/app/invest"}>
      <Sheet
        title="Search investments"
        full
        initialFocus="input[type=search]"
        restoreFocus={false}
        open={!locked}
        onOpenChange={(open) => {
          if (open) return;
          if (
            origin === "/app/profile/money-profile/explore" ||
            origin === "/app/profile/money-profile/both"
          ) {
            void router.navigate({
              to: "/app/profile/money-profile/$profileStep",
              params: { profileStep: origin.endsWith("/both") ? "both" : "explore" },
              replace: true,
            });
          } else {
            void router.navigate({
              to: origin ?? "/app/invest",
              replace: true,
              state: { restoreSearchFocus: true },
            });
          }
        }}
      >
        <form className="fs-search" role="search" onSubmit={(event) => event.preventDefault()}>
          <label className="fs-field">
            {t("Search investments")}
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("Name or ticker")}
            />
          </label>
        </form>
        <div className="fs-chips" role="group" aria-label={t("Asset filters")}>
          {searchFilters.map((item) => (
            <Chip key={item} selected={filter === item} onClick={() => setFilter(item)}>
              {item}
            </Chip>
          ))}
        </div>
        {!query && filter === "All" && (
          <>
            <Group title="Recent searches">
              {wallet.recentSearches
                .map(assetByTicker)
                .map((asset) =>
                  asset ? (
                    <AssetRow
                      key={asset.ticker}
                      asset={asset}
                      onOpen={() => remember(asset.ticker)}
                    />
                  ) : null,
                )}
            </Group>
            <Group title="Trending">
              {assets.slice(0, 4).map((asset) => (
                <AssetRow key={asset.ticker} asset={asset} onOpen={() => remember(asset.ticker)} />
              ))}
            </Group>
          </>
        )}
        <p className="fs-muted" role="status">
          {t("{count} results", { count: results.length })}
        </p>
        <Group title="Results">
          {results.map((asset) => (
            <AssetRow key={asset.ticker} asset={asset} onOpen={() => remember(asset.ticker)} />
          ))}
        </Group>
        {!results.length && <Empty text="No assets match your search." />}
      </Sheet>
    </Screen>
  );
}
export function AssetDetail({ ticker }: { ticker: string }) {
  const t = useCopy();
  const asset = assetByTicker(ticker);
  const wallet = useWallet();
  const reduced = useAppStore((state) => state.reduceMotion);
  const systemReduced = useReducedMotion();
  const animateShared = !reduced && !systemReduced;
  const [sellNote, setSellNote] = useState(false);
  if (!asset)
    return (
      <Screen title="Asset unavailable" back="/app/invest">
        <Empty text="Search for another asset." to="/app/invest/search" action="Search" />
      </Screen>
    );
  const holding = wallet.holdings.find((item) => item.ticker === asset.ticker);
  const starred = wallet.watchlist.includes(asset.ticker);
  const example = orderQuote(asset, "buy", 100000, "AED");
  const exampleCost = example.execution + example.conversion + Math.round(example.yearly / 12);
  const day = useAppStore.getState().demoNow;
  const fundContribution =
    wallet.savings.find((item) => item.ticker === asset.ticker)?.amount ?? 100_000;
  const annualStart =
    asset.kind === "ETFs"
      ? (priceSeries({
          seed: asset.ticker,
          date: day,
          range: "1Y",
          finalValue: asset.price,
          dayMovement: 0,
        })[0]?.value ?? asset.price)
      : asset.price;
  return (
    <Screen
      title={asset.name}
      {...(animateShared ? { titleLayout: `asset-${ticker}-name` } : {})}
      back="/app/invest"
      actions={
        <IconButton
          label={starred ? "Remove from watchlist" : "Add to watchlist"}
          onClick={() =>
            useAppStore.getState().updateWallet({
              watchlist: starred
                ? wallet.watchlist.filter((item) => item !== ticker)
                : [...wallet.watchlist, ticker],
            })
          }
        >
          <Star weight={starred ? "fill" : "regular"} />
        </IconButton>
      }
    >
      <div className="fs-asset-identity">
        <BrandLogo brand={asset.ticker} stock shared={animateShared} />
        <p className="fs-muted">
          {asset.ticker} · {asset.exchange}
        </p>
      </div>
      <AccountChart
        value={asset.price}
        currency={asset.currency}
        movement={Math.round((asset.price * asset.change) / 100)}
        label="Asset price"
        marketQuote
        seed={asset.ticker}
        volatility={assetVolatility(asset)}
        headlineLayout={`asset-${ticker}-price`}
      />
      <IllustrativeNote message="Prices, costs and fund details are illustrative." />
      {holding && (
        <Group title="Your position">
          <ListRow
            title={<AmountText value={orderValue(holding)} />}
            subtitle={t("{shares} shares", { shares: holding.units.toFixed(4) })}
            trailing={
              <Performance
                amount={orderValue(holding) - holding.cost}
                base={holding.cost}
                period="All time"
              />
            }
          />
        </Group>
      )}
      <details className="fs-disclosure">
        <summary>{t("About")}</summary>
        <p>
          {t(
            asset.kind === "ETFs"
              ? "A fund that holds a basket of securities. The price can rise or fall."
              : asset.kind === "Gold"
                ? "Exposure to the price of gold. The value changes as the gold price moves."
                : "A listed share. Its value depends on the company and the market.",
          )}
        </p>
      </details>
      <h2 className="fs-section-title">{t("Key facts")}</h2>
      <dl className="fs-block">
        {asset.kind === "ETFs" ? (
          <>
            <DetailLine label="Annual fund cost">
              <FeeAmount
                amount={Math.round((fundContribution * asset.annualCost) / 100)}
                base={fundContribution}
                annualRate={asset.annualCost}
              />
            </DetailLine>
            <DetailLine label="On this contribution">
              <AmountText value={fundContribution} />
            </DetailLine>
            <DetailLine label="Illustrative past return">
              <Performance
                amount={asset.price - annualStart}
                base={annualStart}
                currency={asset.currency}
                period="1Y"
                marketQuote
              />
            </DetailLine>
            <DetailLine label="Holdings">{asset.halal ? "448" : "1,412"}</DetailLine>
            <DetailLine label="Halal status">
              {asset.halal ? "Sharia-screened" : "Screening unconfirmed"}
            </DetailLine>
            <DetailLine label="Issuer">Sample index provider</DetailLine>
            <DetailLine label="Fund registered in">Ireland</DetailLine>
          </>
        ) : asset.kind === "Stocks" ? (
          <>
            <DetailLine label="Market cap">
              {asset.ticker === "AAPL" ? "USD 4.06T" : "USD 28.63B"}
            </DetailLine>
            <DetailLine label="P/E">{asset.ticker === "AAPL" ? "36.48" : "18.37"}</DetailLine>
            <DetailLine label="Dividend yield">
              {rateText(0.81)} {t("per year")}
            </DetailLine>
          </>
        ) : (
          <DetailLine label="Unit">{asset.ticker === "XAU" ? "Gram" : "Share"}</DetailLine>
        )}
      </dl>
      {asset.kind === "ETFs" && (
        <p className="fs-muted">{t("Past performance isn't a guide to the future.")}</p>
      )}
      <div className="fs-detail-line fs-cost">
        <span>
          {t("Costs in AED")}
          <br />
          <small>
            {t("Investing")} <AmountText value={100000} /> {t("costs about")}{" "}
            <FeeAmount amount={exampleCost} base={100_000} />.
          </small>
        </span>
        <Info title="Costs in AED">
          <p>
            {t(
              "This estimate includes one month of fund costs. Review the order fee, currency conversion and yearly fund cost before placing an order.",
            )}
          </p>
        </Info>
      </div>
      {sellNote && (
        <p className="fs-error" role="status">
          {t("You have no position to sell.")}
        </p>
      )}
      <div className="fs-actions fs-sticky-actions">
        <Action to={`/app/invest/order/${ticker}/buy`}>Buy</Action>
        {holding ? (
          <Action to={`/app/invest/order/${ticker}/sell`} secondary>
            Sell
          </Action>
        ) : (
          <Button variant="secondary" onClick={() => setSellNote(true)}>
            Sell
          </Button>
        )}
      </div>
    </Screen>
  );
}

export function Order({ ticker, side }: { ticker: string; side: "buy" | "sell" }) {
  const t = useCopy();
  const language = useLanguage();
  const asset = assetByTicker(ticker);
  const wallet = useWallet();
  const locked = useAppStore((state) => state.locked);
  const profile = useAppStore((state) => state.moneyProfiles[state.story]);
  const navigate = useNavigate();
  const [mode, setMode] = useState<"AED" | "Shares">("AED");
  const [raw, setRaw] = useState("");
  const [stage, setStage] = useState<"amount" | "review" | "processing" | "done">("amount");
  const [face, setFace] = useState(false);
  const [result, setResult] = useState<Transaction | null>(null);
  const [failure, setFailure] = useState("");
  const [understood, setUnderstood] = useState(false);
  if (!asset) return <Screen title="Asset unavailable" back="/app/invest" />;
  const fundCheck = asset.kind === "ETFs" && side === "buy" ? firstFundStep(profile) : "ready";
  if (fundCheck === "questions")
    return (
      <Screen title="What you know" back={`/app/invest/asset/${ticker}`}>
        <p>{t("Answer two short questions before your first fund order.")}</p>
        <Button
          onClick={() =>
            void navigate({
              to: "/app/profile/money-profile/$profileStep",
              params: { profileStep: "understanding" },
              search: { order: ticker },
            })
          }
        >
          {t("Check what you know")}
        </Button>
      </Screen>
    );
  const cash = wallet.cash;
  const unitsHeld = wallet.holdings.find((holding) => holding.ticker === ticker)?.units ?? 0;
  const value = mode === "AED" ? Math.round(Number(raw || 0) * 100) : Number(raw || 0);
  const entry = mode === "AED" ? "AED" : "shares";
  const quote = orderQuote(asset, side, value, entry);
  const insufficient = side === "buy" && quote.total > cash;
  const oversell = side === "sell" && quote.units > unitsHeld;
  const minimum = value > 0 && quote.value < 1000;
  const ready = value > 0 && !insufficient && !minimum && !oversell;
  const back = `/app/invest/asset/${ticker}`;
  const execute = () => {
    setFace(false);
    setStage("processing");
    const persona = useAppStore.getState().story;
    const generation = useAppStore.getState().generation;
    setTimeout(() => {
      if (useAppStore.getState().generation !== generation) return;
      if (useAppStore.getState().story !== persona) {
        setFailure("Account changed. Review the order again.");
        setStage("amount");
        return;
      }
      const transaction = useAppStore.getState().placeOrder(ticker, side, value, entry);
      if (transaction) {
        setResult(transaction);
        setStage("done");
      } else {
        setFailure("The order was not placed. Check the amount and review it again.");
        setStage("amount");
      }
    }, 1200);
  };
  const errors = (
    <div role="status" className="fs-block">
      {insufficient && (
        <>
          <p className="fs-error">
            {t("Not enough cash. You have")} <AmountText value={cash} /> {t("available.")}
          </p>
          <Action to={`/app/payments/add?returnTo=/app/invest/order/${ticker}/${side}`} secondary>
            Add money
          </Action>
        </>
      )}
      {minimum && (
        <p className="fs-error">
          {t("The minimum order is")} <AmountText value={1000} />.
        </p>
      )}
      {oversell && (
        <p className="fs-error">
          {t("You hold {shares} shares. Enter a smaller amount.", { shares: unitsHeld.toFixed(4) })}
        </p>
      )}
      {failure && <p className="fs-error">{t(failure)}</p>}
    </div>
  );
  if (stage === "done" && result)
    return (
      <Screen title="Order placed" back={back}>
        <SuccessCheck />
        <p className="fs-price-title">
          <AmountText value={Math.abs(result.amount)} roll />
        </p>
        <p>
          {t("Executed at {time}", { time: uaeTime(14, 32, language) })}
          {result.note && ` · ${t(result.note)}`}
        </p>
        <Action to="/app/invest">Done</Action>
      </Screen>
    );
  if (stage === "processing")
    return (
      <Screen title="Order placed">
        <Skeleton label="Executing your order" />
      </Screen>
    );
  if (stage === "review")
    return (
      <Screen title="Review order" back={back}>
        <Group>
          <ListRow
            title={asset.name}
            subtitle={side === "buy" ? "Buy" : "Sell"}
            leading={<BrandLogo brand={ticker} stock />}
          />
        </Group>
        <dl className="fs-block">
          <DetailLine label="Order type">Market</DetailLine>
          <DetailLine label="Estimated shares">{quote.units.toFixed(4)}</DetailLine>
          <DetailLine label="Price">
            <AmountText currency={asset.currency} value={asset.price} />
          </DetailLine>
          <DetailLine label="Order fee">
            <FeeAmount amount={quote.execution} base={quote.value} />
          </DetailLine>
          <DetailLine label="Currency conversion">
            <FeeAmount amount={quote.conversion} base={quote.value} />
          </DetailLine>
          <DetailLine label="Fund running cost per year">
            <FeeAmount amount={quote.yearly} base={quote.value} annualRate={asset.annualCost} />
          </DetailLine>
          <DetailLine label="Total">
            <strong>
              <AmountText value={quote.total} />
            </strong>
          </DetailLine>
        </dl>
        <IllustrativeNote />
        {errors}
        {fundCheck === "warning" && (
          <section className="fs-block" aria-labelledby="fund-explanation">
            <h2 className="fs-section-title" id="fund-explanation">
              {t("Before your first fund order")}
            </h2>
            <p>
              {t(
                "A fund spreads your money across companies. You can still lose money, even if the fund rose last year.",
              )}
            </p>
            <label className="fs-control-switch">
              <input
                type="checkbox"
                checked={understood}
                onChange={(event) => setUnderstood(event.currentTarget.checked)}
              />
              <span>{t("I understand the fund can lose value")}</span>
            </label>
          </section>
        )}
        <SwipeToConfirm
          label="Swipe to confirm"
          disabled={!ready || (fundCheck === "warning" && !understood)}
          onConfirm={() => setFace(true)}
        />
        <Button variant="text" onClick={() => setStage("amount")}>
          Edit amount
        </Button>
        {face && <FaceDialog onCancel={() => setFace(false)} onConfirm={execute} />}
      </Screen>
    );
  return (
    <Screen title={asset.name} back={back}>
      <Sheet
        title={side === "buy" ? "Buy" : "Sell"}
        open={!locked}
        onOpenChange={(open) => {
          if (!open) void navigate({ to: "/app/invest/asset/$ticker", params: { ticker } });
        }}
      >
        <p>{asset.name}</p>
        <SegmentedControl
          label="Order unit"
          options={["AED", "Shares"] as const}
          getLabel={(option) => (option === "AED" ? "Dirhams" : option)}
          value={mode}
          onChange={(next) => {
            if (next === mode) return;
            setRaw(
              raw
                ? next === "Shares"
                  ? ((Number(raw) * 100) / aedPrice(asset)).toFixed(4)
                  : ((Number(raw) * aedPrice(asset)) / 100).toFixed(2)
                : "",
            );
            setMode(next);
          }}
        />
        <NumberField
          label={mode === "AED" ? "Amount in dirhams" : "Shares"}
          value={raw}
          setValue={setRaw}
          step={mode === "AED" ? "0.01" : "0.0001"}
        />
        <div className="fs-chips">
          {[100, 500, 1000].map((item) => (
            <Chip
              key={item}
              selected={mode === "AED" && Number(raw) === item}
              onClick={() => {
                setMode("AED");
                setRaw(String(item));
              }}
            >
              <AmountText value={item * 100} />
            </Chip>
          ))}
        </div>
        <p className="fs-muted">
          {t("Available cash")} <AmountText value={cash} />
        </p>
        <Keypad value={raw} onValue={setRaw} over={insufficient || oversell} />
        {errors}
        <Button disabled={!ready} onClick={() => setStage("review")}>
          Review
        </Button>
      </Sheet>
    </Screen>
  );
}
export function SavingsDetail({ ticker }: { ticker: string }) {
  const t = useCopy();
  const wallet = useWallet();
  const plan = wallet.savings.find((item) => item.ticker === ticker);
  const [amount, setAmount] = useState(String((plan?.amount ?? 0) / 100));
  const [edit, setEdit] = useState<"amount" | "delete" | null>(null);
  if (!plan)
    return (
      <Screen title="Savings plan" back="/app/invest">
        <Empty text="This savings plan was removed." action="Done" to="/app/invest" />
      </Screen>
    );
  const update = (patch: Partial<typeof plan>) =>
    useAppStore.getState().updateWallet({
      savings: wallet.savings.map((item) =>
        item.ticker === ticker ? { ...item, ...patch } : item,
      ),
    });
  return (
    <Screen title="Savings plan" back="/app/invest">
      <p>{assetByTicker(ticker)?.name}</p>
      <p className="fs-price-title">
        <AmountText value={plan.amount} />
      </p>
      <p>{t(plan.paused ? "Paused" : "Every 28th · Next: 28 Jan")}</p>
      <div className="fs-actions">
        <Button onClick={() => update({ paused: !plan.paused })}>
          {plan.paused ? "Resume" : "Pause"}
        </Button>
        <Button variant="secondary" onClick={() => setEdit("amount")}>
          Edit amount
        </Button>
      </div>
      <Button className="fs-destructive" variant="text" onClick={() => setEdit("delete")}>
        Delete plan
      </Button>
      <Sheet
        title={edit === "delete" ? "Delete savings plan" : "Edit amount"}
        open={edit !== null}
        onOpenChange={(open) => {
          if (!open) setEdit(null);
        }}
      >
        {edit === "delete" ? (
          <>
            <p>{t("Future orders for this plan will stop.")}</p>
            <Button
              variant="secondary"
              onClick={() => {
                useAppStore.getState().updateWallet({
                  savings: wallet.savings.filter((item) => item.ticker !== ticker),
                });
                setEdit(null);
              }}
            >
              Delete plan
            </Button>
          </>
        ) : (
          <>
            <NumberField
              label="Monthly amount in dirhams"
              value={amount}
              setValue={setAmount}
              min={10}
            />
            <Button
              disabled={Number(amount) < 10}
              onClick={() => {
                update({ amount: Math.round(Number(amount) * 100) });
                setEdit(null);
              }}
            >
              Save amount
            </Button>
          </>
        )}
      </Sheet>
    </Screen>
  );
}
