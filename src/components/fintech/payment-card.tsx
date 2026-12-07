import { type PointerEvent } from "react";
import { ContactlessPayment } from "@phosphor-icons/react/dist/csr/ContactlessPayment";
import metal from "@/assets/generated/card-metal.webp";
import desertGold from "@/assets/generated/card-desert-gold.webp";
import pearl from "@/assets/generated/card-pearl.webp";
import type { CardStyle } from "@/data/card-style";
import { logoFiles } from "@/data/logo-files";
import { useAppStore } from "@/state/store";
import { useCopy } from "@/i18n/language";

export function PaymentCard({
  lastFour,
  frozen,
  flipped,
  onFlip,
  appearance = "Black",
}: {
  lastFour: string;
  frozen: boolean;
  flipped: boolean;
  onFlip?: () => void;
  appearance?: CardStyle;
}) {
  const t = useCopy();
  const reduced = useAppStore((state) => state.reduceMotion);
  const tilt = (event: PointerEvent<HTMLElement>) => {
    if (
      reduced ||
      event.pointerType === "touch" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    const y = Math.min(1, Math.max(0, (event.clientY - box.top) / box.height));
    event.currentTarget.style.setProperty("--card-tilt-x", `${(0.5 - y) * 16}deg`);
    event.currentTarget.style.setProperty("--card-tilt-y", `${(x - 0.5) * 16}deg`);
    event.currentTarget.style.setProperty("--card-light", `${x * 100}% ${y * 100}%`);
  };
  const reset = (event: PointerEvent<HTMLElement>) => {
    for (const property of ["--card-tilt-x", "--card-tilt-y", "--card-light"]) {
      event.currentTarget.style.removeProperty(property);
    }
  };
  const texture =
    appearance === "Desert Gold" ? desertGold : appearance === "Pearl" ? pearl : metal;
  const graphic = (
    <span className="fs-card-object-inner" dir="ltr" aria-hidden="true">
      <span className="fs-card-face fs-card-face-front">
        <img className="fs-card-metal" src={texture} alt="" width={768} height={512} />
        <span className="fs-card-wordmark">
          <img src="/logos/trade-republic.png" alt="" width={140} height={14} />
          <ContactlessPayment size={25} />
        </span>
        <span className="fs-card-number">•••• {lastFour}</span>
        <span className="fs-visa">
          <img src={`/logos/${logoFiles["visa"]}`} alt="" width={40} height={16} />
        </span>
      </span>
      <span className="fs-card-face fs-card-face-back">
        <img className="fs-card-metal" src={texture} alt="" width={768} height={512} />
        <span className="fs-card-strip" />
        <span className="fs-card-number">9099 4161 2656 {lastFour}</span>
        <span className="fs-card-expiry">09/29 · CVC 648</span>
      </span>
    </span>
  );
  const display = {
    className: "fs-card-object",
    "data-frozen": frozen,
    "data-flipped": flipped,
    "data-card-style": appearance,
    onPointerMove: tilt,
    onPointerLeave: reset,
  };
  return onFlip ? (
    <button
      {...display}
      type="button"
      aria-label={t(flipped ? "Hide card details" : "Show card details")}
      aria-description={t("Card ending in {lastFour}. {status}.", {
        lastFour,
        status: t(frozen ? "Frozen" : "Active"),
      })}
      aria-pressed={flipped}
      onClick={onFlip}
    >
      {graphic}
    </button>
  ) : (
    <div
      {...display}
      role="img"
      aria-label={t("{style} card ending in {lastFour}", { style: t(appearance), lastFour })}
    >
      {graphic}
    </div>
  );
}
