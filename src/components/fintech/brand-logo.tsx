import { Monogram } from "@/components/ui/app-kit";
import { RowIcon } from "@/components/ui/row-icon";
import { logoFiles } from "@/data/logo-files";
import type { Transaction } from "@/data/app-demo";
import * as motion from "framer-motion/m";
import { useAppStore } from "@/state/store";

const instruments: Record<string, string> = {
  ISAC: "ishares",
  ISWD: "ishares",
  IAU: "ishares",
  AAPL: "apple",
  VOO: "vanguard",
  VTI: "vanguard",
  VXUS: "vanguard",
  BND: "vanguard",
  VWO: "vanguard",
  MSFT: "microsoft",
  NVDA: "nvidia",
  AMZN: "amazon",
  GOOGL: "alphabet",
  TSLA: "tesla",
  AVGO: "broadcom",
  INTC: "intel",
  ORCL: "oracle",
  ADBE: "adobe",
  NFLX: "netflix",
  COST: "costco",
  V: "visa",
  MA: "mastercard",
  ADNOCGAS: "adnoc",
  ADNOCDIST: "adnoc",
  QQQ: "invesco",
  GLD: "spdr",
  SPUS: "spfunds",
  SPSK: "spfunds",
};

const merchantNames: Record<string, string> = {
  "Etisalat by e&": "etisalat",
  "Starbucks Dubai Mall": "starbucks",
  "VOX Cinemas": "vox",
  "Emirates NBD": "enbd",
  "Dubai Islamic Bank": "dib",
  "ENBD X": "enbd-x",
};

export function BrandLogo({
  brand,
  fallback = brand,
  hue,
  stock = false,
  shared = false,
}: {
  brand: string;
  fallback?: string;
  hue?: number;
  stock?: boolean;
  shared?: boolean;
}) {
  const reduced = useAppStore((state) => state.reduceMotion);
  const name = stock
    ? (instruments[brand] ?? brand.toLowerCase())
    : (merchantNames[brand] ?? brand.toLowerCase());
  const file = logoFiles[name];
  return file ? (
    <motion.span
      className="fs-brand-logo"
      data-brand={name}
      data-stock={stock}
      aria-hidden="true"
      {...(shared && !reduced ? { layoutId: `asset-${brand}-logo` } : {})}
    >
      <img src={`/logos/${file}`} alt="" loading="lazy" decoding="async" width={40} height={40} />
    </motion.span>
  ) : (
    <Monogram text={fallback} {...(hue === undefined ? {} : { hue })} />
  );
}

export function TransactionLogo({ transaction }: { transaction: Transaction }) {
  if (transaction.title === "Rent cheque cleared") return <RowIcon title="Rent" />;
  if (transaction.paymentPot) {
    const title =
      transaction.paymentPot === "rent"
        ? "Rent"
        : transaction.paymentPot === "school-fees"
          ? "School fees"
          : "Big payments";
    return <RowIcon title={title} />;
  }
  return (
    <BrandLogo brand={transaction.title} fallback={transaction.monogram} hue={transaction.hue} />
  );
}
