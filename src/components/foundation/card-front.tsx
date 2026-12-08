import { ContactlessPayment } from "@phosphor-icons/react/dist/csr/ContactlessPayment";
import metal from "@/assets/generated/card-metal.webp";
import desertGold from "@/assets/generated/card-desert-gold.webp";
import pearl from "@/assets/generated/card-pearl.webp";
import type { CardStyle } from "@/data/card-style";
import { logoFiles } from "@/data/logo-files";

const textures = { Black: metal, "Desert Gold": desertGold, Pearl: pearl };

export function CardTexture({
  appearance,
  lazy,
  priority,
}: {
  appearance: CardStyle;
  lazy?: boolean;
  priority?: boolean;
}) {
  return (
    <img
      className="fs-card-metal"
      src={textures[appearance]}
      alt=""
      width={768}
      height={512}
      loading={lazy ? "lazy" : undefined}
      fetchPriority={priority ? "high" : undefined}
    />
  );
}

export function CardFront({
  appearance,
  lastFour,
  lazy,
  priority,
}: {
  appearance: CardStyle;
  lastFour?: string;
  lazy?: boolean;
  priority?: boolean;
}) {
  return (
    <span className="fs-card-face fs-card-face-front" dir="ltr" aria-hidden="true">
      <CardTexture appearance={appearance} lazy={Boolean(lazy)} priority={Boolean(priority)} />
      <span className="fs-card-wordmark">
        <img
          src="/logos/trade-republic.png"
          alt=""
          width={140}
          height={14}
          loading={lazy ? "lazy" : undefined}
        />
        <ContactlessPayment size={25} />
      </span>
      {lastFour && <span className="fs-card-number">•••• {lastFour}</span>}
      <span className="fs-visa">
        <img
          src={`/logos/${logoFiles["visa"]}`}
          alt=""
          width={40}
          height={16}
          loading={lazy ? "lazy" : undefined}
        />
      </span>
    </span>
  );
}
