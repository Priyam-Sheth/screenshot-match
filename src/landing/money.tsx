import { LandingDirham } from "./dirham-glyph";
import { landingAmount } from "./format";
import type { LandingLocale } from "./copy";

export function LandingMoney({
  value,
  locale,
  decimals = value % 100 !== 0,
  signed = false,
}: {
  value: number;
  locale: LandingLocale;
  decimals?: boolean;
  signed?: boolean;
}) {
  const digits = landingAmount(value, locale, decimals);
  const amount = signed && value > 0 ? "+" + digits : digits;
  return (
    <span className="landing-money">
      <bdi dir="ltr" aria-hidden="true">
        <LandingDirham />
        {amount}
      </bdi>
      <span className="sr-only">
        {amount} {locale === "ar" ? "درهم إماراتي" : "UAE dirhams"}
      </span>
    </span>
  );
}
