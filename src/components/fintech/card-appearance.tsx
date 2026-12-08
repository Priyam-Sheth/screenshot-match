import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ArrowLeft } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { ArrowRight } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { Button, Chip, IconButton } from "@/components/ui/app-kit";
import { cardStyles, defaultCardStyle, type CardStyle } from "@/data/card-style";
import { useCopy, useLanguage } from "@/i18n/language";
import { useAppStore, useWallet } from "@/state/store";
import { PaymentCard } from "./payment-card";
import { Screen } from "./shared";

export function CardAppearance() {
  const t = useCopy();
  const rtl = useLanguage() === "ar";
  const story = useAppStore((state) => state.story);
  const card = useWallet().card;
  const current = card.style ?? defaultCardStyle(story);
  const [preview, setPreview] = useState<CardStyle>(current);
  const [chosen, setChosen] = useState(false);
  const start = useRef<number | null>(null);
  const step = (direction: number) => {
    setPreview(
      (value) =>
        cardStyles[
          (cardStyles.indexOf(value) + direction + cardStyles.length) % cardStyles.length
        ]!,
    );
    setChosen(false);
  };
  const swipe = (event: PointerEvent<HTMLDivElement>) => {
    if (start.current === null) return;
    const delta = event.clientX - start.current;
    if (Math.abs(delta) > 40) step(delta < 0 === rtl ? -1 : 1);
    start.current = null;
  };
  const arrow = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    step((event.key === "ArrowRight") !== rtl ? 1 : -1);
  };

  return (
    <Screen title="Card style" back="/app/payments/card">
      <div
        className="fs-card-carousel"
        role="group"
        aria-label={t("Card styles")}
        onKeyDown={arrow}
      >
        <div
          className="fs-card-carousel-view"
          onPointerDown={(event) => {
            start.current = event.clientX;
            event.currentTarget.setPointerCapture?.(event.pointerId);
          }}
          onPointerUp={swipe}
          onPointerCancel={() => {
            start.current = null;
          }}
        >
          <div className={chosen ? "fs-card-style-chosen" : ""} key={preview}>
            <PaymentCard appearance={preview} lastFour="4417" frozen={false} flipped={false} />
          </div>
        </div>
        <div className="fs-card-carousel-actions">
          <IconButton label="Previous style" onClick={() => step(-1)}>
            <ArrowLeft className="fs-directional" size={20} aria-hidden="true" />
          </IconButton>
          <p role="status">
            {t(preview)}
            {preview === current && <> · {t("Current style")}</>}
          </p>
          <IconButton label="Next style" onClick={() => step(1)}>
            <ArrowRight className="fs-directional" size={20} aria-hidden="true" />
          </IconButton>
        </div>
        <div className="fs-card-style-chips">
          {cardStyles.map((style) => (
            <Chip
              key={style}
              selected={preview === style}
              onClick={() => {
                setPreview(style);
                setChosen(false);
              }}
            >
              {t(style)}
            </Chip>
          ))}
        </div>
      </div>
      {preview !== current && (
        <Button
          onClick={() => {
            useAppStore.getState().updateWallet({ card: { ...card, style: preview } });
            setChosen(true);
          }}
        >
          {t("Choose {style}", { style: t(preview) })}
        </Button>
      )}
      {chosen && (
        <p className="fs-muted" role="status">
          {t("Illustrative delivery takes 3–5 working days and costs 0 dirhams.")}
        </p>
      )}
    </Screen>
  );
}
