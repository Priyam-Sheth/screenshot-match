import { lazy, Suspense, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { FaceDialog } from "@/components/layouts/app-device";
import {
  AmountText,
  Button,
  Chip,
  Group,
  SegmentedControl,
  Sheet,
  SuccessCheck,
  SwipeToConfirm,
} from "@/components/ui/app-kit";
import { useCopy } from "@/i18n/language";
import {
  goldAllocationOptions,
  goldAmount,
  goldGrams,
  goldMinimum,
  goldPrice,
  goldSpread,
  goldTicker,
  gramLabel,
  karatPrice,
  type GoldAllocation,
} from "@/lib/gold";
import { useAppStore, useWallet } from "@/state/store";
import { AccountChart } from "./chart";
import { FeeAmount, Performance } from "./percent-display";
import { rateText } from "@/lib/format/percent";
import { Sparkline } from "./sparkline";
import { Action, DetailLine, IllustrativeNote, Keypad, NumberField, Screen } from "./shared";

const goldPath = "/app/invest/asset/XAU";
const WeightAnimation = lazy(async () => ({
  default: (await import("@/components/ui/amount-animation")).WeightAnimation,
}));

function GoldOwned({ units, from }: { units: number; from: number }) {
  const t = useCopy();
  const reduced = useAppStore((state) => state.reduceMotion);
  const still = useReducedMotion();
  const [before, after] = t("You own {grams} g of gold", { grams: "\uE002" }).split("\uE002");
  return (
    <p role="status" className="fs-price-title">
      <span className="sr-only">{t("You own {grams} g of gold", { grams: gramLabel(units) })}</span>
      <span aria-hidden="true">
        {before}
        <bdi dir="ltr">
          {reduced || still ? (
            gramLabel(units)
          ) : (
            <Suspense fallback={gramLabel(units)}>
              <WeightAnimation from={from} value={units} />
            </Suspense>
          )}
        </bdi>
        {after}
      </span>
    </p>
  );
}

export function GoldDetail() {
  const t = useCopy();
  const wallet = useWallet();
  const hidden = useAppStore((state) => state.hiddenAmounts);
  const holding = wallet.holdings.find((item) => item.ticker === goldTicker);
  const [live, setLive] = useState(goldPrice);
  const [allocation, setAllocation] = useState<GoldAllocation>(wallet.goldAllocation ?? 0);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");

  return (
    <Screen title="Gold" back="/app/invest">
      <p>
        <strong>{t("Gold · 24 karat")}</strong>
      </p>
      <IllustrativeNote message="Prices and storage terms are illustrative." />
      <div className="fs-block">
        <AccountChart
          value={goldPrice}
          movement={187}
          label="Dubai gold rate"
          marketQuote
          seed="XAU"
          tone="gold"
          volatility={0.28}
          onLiveValue={(_, value) => setLive(value)}
          roll
        />
      </div>
      <section className="fs-block">
        <h2 className="fs-section-title fs-gold-table-title">{t("Dubai gold rate")}</h2>
        <p className="fs-muted">{t("Price per gram")}</p>
        <dl>
          {[24, 22, 21, 18].map((karat) => (
            <DetailLine key={karat} label={t("{karat} karat", { karat })}>
              <AmountText value={karatPrice(karat, live)} />
            </DetailLine>
          ))}
        </dl>
      </section>
      {holding && (
        <section className="fs-block">
          <h2 className="fs-section-title">{t("Your gold")}</h2>
          <dl>
            <DetailLine label="Weight">
              <bdi>{hidden ? "••••" : t("{grams} g", { grams: gramLabel(holding.units) })}</bdi>
            </DetailLine>
            <DetailLine label="Value">
              <AmountText value={Math.round(holding.units * live)} />
            </DetailLine>
            <DetailLine label="Position change">
              <Performance
                amount={Math.round(holding.units * live) - holding.cost}
                base={holding.cost}
                period="All time"
              />
            </DetailLine>
          </dl>
          <Sparkline seed="uae-gold" value={live} movement={187} label="Gold price" tone="gold" />
        </section>
      )}
      <Action to="/app/invest/gold/buy" secondary className="fs-gold-buy">
        {t("Buy gold")}
      </Action>
      <Sheet
        title="Add gold to Grow"
        trigger={<Button variant="secondary">{t("Add gold to Grow")}</Button>}
        open={open}
        onOpenChange={(show) => {
          if (show) setAllocation(wallet.goldAllocation ?? 0);
          setOpen(show);
        }}
      >
        <p>{t("Choose the share of Grow to put in gold.")}</p>
        <div className="fs-chips" role="group" aria-label={t("Gold share")}>
          {goldAllocationOptions.map((option) => (
            <Chip
              key={option}
              selected={allocation === option}
              onClick={() => setAllocation(option)}
            >
              <bdi dir="ltr">{rateText(option)}</bdi>
            </Chip>
          ))}
        </div>
        <p className="fs-muted">{t("The plan still needs your approval before it buys gold.")}</p>
        <Button
          onClick={() => {
            const saved = useAppStore.getState().setGoldAllocation(allocation);
            setMessage(
              saved ? "Gold share saved" : "Cancel the scheduled approval before changing Grow.",
            );
            setOpen(false);
          }}
        >
          {t("Save gold share")}
        </Button>
      </Sheet>
      <p role="status" className="fs-muted">
        {t(message)}
      </p>
      <Group>
        <li>
          <Button disabled variant="text">
            {t("Collect as a gold bar or coin · coming 2027")}
          </Button>
        </li>
      </Group>
    </Screen>
  );
}

export function GoldBuy() {
  const t = useCopy();
  const wallet = useWallet();
  const [unit, setUnit] = useState<"Dirhams" | "Grams">("Dirhams");
  const [raw, setRaw] = useState("");
  const [review, setReview] = useState(false);
  const [face, setFace] = useState(false);
  const [result, setResult] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [failed, setFailed] = useState(false);
  const quantity = /^\d{0,7}(\.\d{0,6})?$/.test(raw) ? Number(raw) : 0;
  const amount = unit === "Dirhams" ? Math.round(quantity * 100) : goldAmount(quantity);
  const spread = goldSpread(amount);
  const grams = goldGrams(amount);
  const total = amount + spread;
  const below = amount < goldMinimum;
  const over = total > wallet.cash;
  const error = over
    ? "Use an amount within your available cash."
    : attempted && below
      ? "Enter at least 10 dirhams."
      : undefined;
  const holding = wallet.holdings.find((item) => item.ticker === goldTicker);
  const minimum = <AmountText value={goldMinimum} />;
  return (
    <Screen
      title={result ? "Gold purchased" : review ? "Review gold purchase" : "Buy gold"}
      back={goldPath}
    >
      {result ? (
        <>
          <SuccessCheck />
          <GoldOwned
            units={holding?.units ?? grams}
            from={Math.max(0, (holding?.units ?? grams) - grams)}
          />
          {holding && holding.units > grams && (
            <p>{t("{grams} g added", { grams: gramLabel(grams) })}</p>
          )}
          <Action to={goldPath}>{t("View gold")}</Action>
        </>
      ) : review ? (
        <>
          <p className="fs-price-title">
            <bdi>{t("{grams} g", { grams: gramLabel(grams) })}</bdi>
          </p>
          <dl className="fs-block">
            <DetailLine label="Quoted price per gram · Example">
              <AmountText value={goldPrice} />
            </DetailLine>
            <DetailLine label="Gold value">
              <AmountText value={amount} />
            </DetailLine>
            <DetailLine label="Spread">
              <FeeAmount amount={spread} base={amount} />
            </DetailLine>
            <DetailLine label="Storage">
              <FeeAmount amount={0} base={amount} />
            </DetailLine>
            <DetailLine label="Total charged">
              <AmountText value={total} />
            </DetailLine>
          </dl>
          <SwipeToConfirm
            label="Swipe to buy gold"
            disabled={below || over}
            onConfirm={() => setFace(true)}
          />
          <Button variant="secondary" onClick={() => setReview(false)}>
            {t("Edit amount")}
          </Button>
          {failed && (
            <p className="fs-error" role="alert">
              {t("Review the details and try again.")}
            </p>
          )}
          {face && (
            <FaceDialog
              onCancel={() => setFace(false)}
              onConfirm={() => {
                const bought = useAppStore.getState().buyGold(amount);
                setFace(false);
                setFailed(!bought);
                setResult(bought);
              }}
            />
          )}
        </>
      ) : (
        <>
          <SegmentedControl
            options={["Dirhams", "Grams"] as const}
            label="Buy gold in"
            value={unit}
            onChange={(next) => {
              setUnit(next);
              setRaw(amount ? String(next === "Dirhams" ? amount / 100 : grams) : "");
              setAttempted(false);
            }}
          />
          <p className="fs-price-title">
            <AmountText value={amount} roll />
          </p>
          <p className="fs-muted" role="status">
            ≈ <bdi>{t("{grams} g", { grams: gramLabel(grams) })}</bdi>
          </p>
          <p className="fs-muted">
            {t("Minimum purchase")} {minimum}
          </p>
          <NumberField
            label={unit === "Dirhams" ? "Amount in dirhams" : "Weight in grams"}
            step={unit === "Dirhams" ? "0.01" : "0.000001"}
            value={raw}
            setValue={(value) => {
              setRaw(value);
              setAttempted(false);
            }}
            {...(error ? { error } : {})}
          />
          <div className="fs-chips" role="group" aria-label={t("Quick amounts")}>
            {[10, 50, 100, 500].map((quick) => (
              <Chip
                key={quick}
                selected={amount === quick * 100}
                onClick={() => {
                  setRaw(String(unit === "Dirhams" ? quick : goldGrams(quick * 100)));
                  setAttempted(false);
                }}
              >
                <AmountText value={quick * 100} showSymbol={false} />
              </Chip>
            ))}
          </div>
          <Keypad
            value={raw}
            onValue={(value) => {
              setRaw(value);
              setAttempted(false);
            }}
            over={over || (attempted && below)}
          />
          <Button
            disabled={over}
            onClick={() => {
              if (below) setAttempted(true);
              else setReview(true);
            }}
          >
            {t("Review")}
          </Button>
        </>
      )}
    </Screen>
  );
}
