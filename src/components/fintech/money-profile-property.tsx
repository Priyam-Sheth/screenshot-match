import { useRef, useState } from "react";
import { Heart } from "@phosphor-icons/react/dist/csr/Heart";
import { useAppStore } from "@/state/store";
import { Link } from "@tanstack/react-router";
import { AmountText, Button } from "@/components/ui/app-kit";
import { localeFor, useCopy, useLanguage } from "@/i18n/language";
import { demoShareFee, demoPropertyMinimum } from "@/lib/money-profile/property-demo";
import { estimateBudget } from "@/lib/money-profile/budget";
import type { ProfileAnswers } from "@/lib/money-profile/rules";
import apartment from "@/assets/property-apartment.jpg";
import villa from "@/assets/property-villa.jpg";
import land from "@/assets/property-land.jpg";
import { Action, Screen } from "./shared";

const photos = { apartment, villa, land };
const photoDetails = {
  apartment: "/property-apartment-detail.jpg",
  villa: "/property-villa-detail.jpg",
  land: "/property-land-detail.jpg",
};
const root = "/app/profile/money-profile";
const properties = [
  {
    id: "apartment",
    name: "Marina apartment",
    type: "Apartment",
    area: "Dubai Marina",
    price: 3_600 * demoPropertyMinimum,
    units: 3_600,
    available: 900,
  },
  {
    id: "villa",
    name: "Garden villa",
    type: "Villa",
    area: "Dubai Hills",
    price: 7_200 * demoPropertyMinimum,
    units: 7_200,
    available: 1_700,
  },
  {
    id: "land",
    name: "Residential plot",
    type: "Land",
    area: "Dubai South",
    price: 2_500 * demoPropertyMinimum,
    units: 2_500,
    available: 500,
  },
] as const;
type Property = (typeof properties)[number];

function PropertyPhoto({ property }: { property: Property }) {
  const t = useCopy();
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const saved = useAppStore((state) => state.moneyProfiles[state.story]?.savedProperties);
  const put = useAppStore((state) => state.patchMoneyProfile);
  const isSaved = saved?.includes(property.id) ?? false;
  return (
    <div className="property-gallery">
      <div
        className="property-gallery-track"
        ref={track}
        aria-label={t("Property photos")}
        tabIndex={0}
        onScroll={(event) => {
          const el = event.currentTarget;
          setActive(Math.round(Math.abs(el.scrollLeft) / el.clientWidth));
        }}
      >
        {[photos[property.id], photoDetails[property.id]].map((src, index) => (
          <img
            className="property-photo"
            key={src}
            src={src}
            alt={t(index === 0 ? "{property} exterior" : "{property} second view", {
              property: t(property.name),
            })}
          />
        ))}
      </div>
      <button
        type="button"
        className="property-heart"
        aria-label={t(isSaved ? "Remove from saved properties" : "Save property")}
        aria-pressed={isSaved}
        onClick={() =>
          put({
            savedProperties: isSaved
              ? (saved?.filter((id) => id !== property.id) ?? [])
              : [...(saved ?? []), property.id],
          })
        }
      >
        <Heart
          key={String(isSaved)}
          size={21}
          weight={isSaved ? "fill" : "bold"}
          aria-hidden="true"
        />
      </button>
      <div className="property-gallery-dots">
        {[0, 1].map((index) => (
          <button
            key={index}
            type="button"
            aria-label={t("Photo {number}", { number: index + 1 })}
            aria-pressed={index === active}
            onClick={() => {
              const el = track.current;
              if (!el) return;
              const direction = getComputedStyle(el).direction === "rtl" ? -1 : 1;
              el.scrollTo({ left: index * el.clientWidth * direction });
            }}
          />
        ))}
      </div>
    </div>
  );
}

export function PropertyCatalog({ profile }: { profile?: ProfileAnswers } = {}) {
  const t = useCopy();
  const budget =
    profile?.budget && profile.budgetDay
      ? estimateBudget(profile.facts, profile.budget, profile.budgetDay)
      : undefined;
  const needsLiquidity = profile?.horizon === "short" || profile?.horizon === "medium";
  const [savedOnly, setSavedOnly] = useState(false);
  const saved = useAppStore((state) => state.moneyProfiles[state.story]?.savedProperties);
  const listings = savedOnly
    ? properties.filter((property) => saved?.includes(property.id))
    : properties;
  return (
    <Screen
      title="Property Slices"
      back={root + "/main-need"}
      className="money-profile-screen property-screen"
    >
      <p>{t("Explore a share or the whole property in one catalogue.")}</p>
      <p className="fs-muted">{t("Demo listings and prices")}</p>
      <p className="property-budget">
        {t(
          "Need access to your money soon? Property shares may take time to sell and exits are uncertain.",
        )}
      </p>
      {needsLiquidity && (
        <p className="fs-muted">
          {t(
            "Your profile has a shorter horizon. Check the exit conditions before considering a share.",
          )}
        </p>
      )}
      <div className="property-filters">
        <Button variant="secondary" aria-pressed={!savedOnly} onClick={() => setSavedOnly(false)}>
          {t("All properties")}
        </Button>
        <Button variant="secondary" aria-pressed={savedOnly} onClick={() => setSavedOnly(true)}>
          <Heart size={16} aria-hidden="true" />
          {t("Saved properties")}
        </Button>
      </div>
      {!listings.length && (
        <p className="fs-muted">{t("Tap the heart on a property to save it here.")}</p>
      )}
      {listings.map((property) => (
        <article className="property-listing" key={property.id}>
          <PropertyPhoto property={property} />
          <div className="property-listing-copy">
            <p className="fs-muted">
              {t(property.type)} · {property.area} · {t("Demo listing")}
            </p>
            <div className="property-card-heading">
              <h2>{t(property.name)}</h2>
            </div>
            <p className="fs-muted">{t("Limited liquidity · Early resale isn’t guaranteed")}</p>
            <dl className="property-metrics">
              <div>
                <dt>{t("Property price")}</dt>
                <dd>
                  <AmountText value={property.price} />
                </dd>
              </div>
              <div>
                <dt>{t("Minimum · 1 share")}</dt>
                <dd>
                  <AmountText value={property.price / property.units} />
                </dd>
              </div>
            </dl>
            {budget && (
              <p className="fs-muted">
                {t(
                  property.price / property.units + demoShareFee <= budget.balance
                    ? "One share plus the demo fee fits your estimated surplus."
                    : "One share plus the demo fee exceeds your estimated surplus.",
                )}
              </p>
            )}
            <Button asChild variant="secondary">
              <Link
                to="/app/profile/money-profile/$profileStep"
                params={{ profileStep: "property-" + property.id }}
              >
                {t("View details")}
              </Link>
            </Button>
          </div>
        </article>
      ))}
    </Screen>
  );
}

export function PropertyDetails({ id, profile }: { id: string; profile: ProfileAnswers }) {
  const property = properties.find((item) => item.id === id);
  if (!property) return <PropertyCatalog profile={profile} />;
  return <PropertyPreview key={property.id} property={property} profile={profile} />;
}

function PropertyPreview({ property, profile }: { property: Property; profile: ProfileAnswers }) {
  const t = useCopy();
  const locale = localeFor(useLanguage());
  const [mode, setMode] = useState<"shares" | "whole">("shares");
  const [count, setCount] = useState("1");
  const [accepted, setAccepted] = useState(false);
  const [review, setReview] = useState(false);
  const quantity = Number(count);
  const valid =
    mode === "whole" ||
    (Number.isInteger(quantity) && quantity >= 1 && quantity <= property.available);
  const subtotal =
    mode === "whole" ? property.price : valid ? quantity * (property.price / property.units) : 0;
  const fee = mode === "shares" && valid ? demoShareFee : 0;
  const total = subtotal + fee;
  const feeRate = subtotal
    ? new Intl.NumberFormat(locale, {
        style: "percent",
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }).format(fee / subtotal)
    : "";
  const shareRate = new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 2,
  }).format(1 / property.units);
  const surplus =
    profile.budget && profile.budgetDay
      ? Math.max(0, estimateBudget(profile.facts, profile.budget, profile.budgetDay).balance)
      : undefined;
  const fits = surplus !== undefined && total <= surplus;
  const enabled = valid && accepted && (mode === "whole" || fits);
  if (review) {
    return (
      <Screen
        title={mode === "shares" ? "Review property shares" : "Whole-property enquiry"}
        back={root + "/property"}
        className="money-profile-screen property-screen"
      >
        <h2>{t(property.name)}</h2>
        <p>
          {t(mode === "shares" ? "{count} share(s) selected" : "Whole property", {
            count: quantity,
          })}
        </p>
        <dl className="property-metrics">
          <div>
            <dt>{t(mode === "shares" ? "Share subtotal" : "Property price")}</dt>
            <dd>
              <AmountText value={subtotal} />
            </dd>
          </div>
          {mode === "shares" && (
            <>
              <div>
                <dt>{t("Illustrative fee")}</dt>
                <dd>
                  <AmountText value={fee} /> ({feeRate})
                </dd>
              </div>
              <div>
                <dt>{t("Estimated total")}</dt>
                <dd>
                  <AmountText value={total} />
                </dd>
              </div>
            </>
          )}
        </dl>
        <p className="fs-muted">
          {t("Demo preview. No order has been placed and no enquiry has been sent.")}
        </p>
        <Button variant="secondary" onClick={() => setReview(false)}>
          {t("Edit selection")}
        </Button>
        <Action to={root + "/property"}>{t("Back to properties")}</Action>
      </Screen>
    );
  }
  return (
    <Screen
      title={t(property.name)}
      back={root + "/property"}
      className="money-profile-screen property-screen"
    >
      <PropertyPhoto property={property} />
      <p className="fs-muted">
        {t(property.type)} · {property.area} · {t("Demo listing")}
      </p>
      <dl className="property-metrics">
        <div>
          <dt>{t("Property price")}</dt>
          <dd>
            <AmountText value={property.price} />
          </dd>
        </div>
        <div>
          <dt>{t("Minimum · 1 share")}</dt>
          <dd>
            <AmountText value={property.price / property.units} />
          </dd>
        </div>
      </dl>
      <p className="fs-muted">
        {t("1 share represents {share} of this property.", { share: shareRate })}
      </p>
      <details className="property-reference">
        <summary>{t("Documents, rights and valuation")}</summary>
        <p>
          {t(
            "Review ownership rights, fees and resale terms in the property documents. This demo contains no legal documents or live valuations.",
          )}
        </p>
        {property.id === "land" && <p>{t("This plot has no rental income in the demo.")}</p>}
      </details>
      <fieldset className="money-profile-choices">
        <legend>{t("How would you like to explore this property?")}</legend>
        <label>
          <input
            type="radio"
            name="property-mode"
            checked={mode === "shares"}
            onChange={() => {
              setMode("shares");
              setAccepted(false);
            }}
          />
          {t("Buy shares")}
        </label>
        <label>
          <input
            type="radio"
            name="property-mode"
            checked={mode === "whole"}
            onChange={() => {
              setMode("whole");
              setAccepted(false);
            }}
          />
          {t("Buy the whole property")}
        </label>
      </fieldset>
      {mode === "shares" && (
        <label className="money-profile-field">
          {t("Number of shares")}
          <small>{t("{count} demo shares available", { count: property.available })}</small>
          <input
            type="number"
            min={1}
            max={property.available}
            step={1}
            inputMode="numeric"
            value={count}
            onChange={(event) => setCount(event.currentTarget.value)}
          />
        </label>
      )}
      <dl className="property-metrics">
        {mode === "shares" && (
          <div>
            <dt>{t("Illustrative fee")}</dt>
            <dd>
              {valid ? (
                <>
                  <AmountText value={fee} /> ({feeRate})
                </>
              ) : (
                "—"
              )}
            </dd>
          </div>
        )}
        <div>
          <dt>{t(mode === "shares" ? "Estimated total" : "Property price")}</dt>
          <dd>{valid ? <AmountText value={total} /> : "—"}</dd>
        </div>
        {surplus !== undefined && (
          <div>
            <dt>{t("Estimated surplus")}</dt>
            <dd>
              <AmountText value={surplus} />
            </dd>
          </div>
        )}
      </dl>
      {mode === "shares" && valid && (
        <p className="property-budget" role="status">
          {t(
            surplus === undefined
              ? "Complete your budget to compare this amount."
              : fits
                ? "This amount fits within your estimated surplus."
                : "This amount exceeds your estimated surplus. Try fewer shares.",
          )}
        </p>
      )}
      {mode === "shares" && surplus === undefined && (
        <Button asChild variant="secondary">
          <Link
            to="/app/profile/money-profile/$profileStep"
            params={{ profileStep: "situation" }}
            search={{ edit: true }}
          >
            {t("Update your budget")}
          </Link>
        </Button>
      )}
      {mode === "whole" && (
        <p className="fs-muted">
          {t(
            "Preview an enquiry about the full property. Purchase fees and financing are outside this demo.",
          )}
        </p>
      )}
      <section className="property-risks">
        <h2>{t("Risks and exit limits")}</h2>
        <p>
          {t(
            mode === "shares"
              ? "Property values can fall. Plan to hold shares long term. Selling depends on buyer demand and platform terms."
              : "Property values can fall. Reselling takes time, and fees, ownership terms and eligibility need to be reviewed.",
          )}
        </p>
        <label>
          <input
            type="checkbox"
            checked={accepted}
            onChange={(event) => setAccepted(event.currentTarget.checked)}
          />{" "}
          {t("I understand the risks and exit limits.")}
        </label>
      </section>
      <Button disabled={!enabled} onClick={() => setReview(true)}>
        {t(mode === "shares" ? "Review shares" : "Preview enquiry")}
      </Button>
    </Screen>
  );
}
