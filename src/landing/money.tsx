import { Dirham } from "@/components/ui/dirham";
import { Roll } from "./kinetics";
import type { LandingLocale } from "./copy";

export function landingAmount(value: number, locale: LandingLocale, decimals = value % 100 !== 0) {
  const digits = decimals ? 2 : 0;
  return new Intl.NumberFormat(locale === "ar" ? "ar-AE" : "en-AE", {
    numberingSystem: "latn",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value / 100);
}

export function LandingMoney({
  value,
  locale,
  roll = false,
  decimals = value % 100 !== 0,
  signed = false,
}: {
  value: number;
  locale: LandingLocale;
  roll?: boolean;
  decimals?: boolean;
  signed?: boolean;
}) {
  const digits = landingAmount(value, locale, decimals);
  const amount = signed && value > 0 ? "+" + digits : digits;
  const digitsCount = decimals ? 2 : 0;
  return (
    <span className="landing-money">
      <bdi dir="ltr" aria-hidden="true">
        <Dirham weight={740} />
        {roll ? (
          <Roll
            value={value / 100}
            format={{
              minimumFractionDigits: digitsCount,
              maximumFractionDigits: digitsCount,
              signDisplay: signed ? "exceptZero" : "auto",
            }}
          >
            {amount}
          </Roll>
        ) : (
          amount
        )}
      </bdi>
      <span className="sr-only">
        {amount} {locale === "ar" ? "درهم إماراتي" : "UAE dirhams"}
      </span>
    </span>
  );
}
