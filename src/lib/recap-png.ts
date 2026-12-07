import art from "@/assets/generated/recap-evening.webp";
import dirhamArt from "@/assets/uae-dirham.svg?raw";
import type { AppLanguage } from "@/i18n/language";
import { appMoney } from "./app-money";

type ExportRow = { label: string; value: string | number };
export type RecapCard = {
  language: AppLanguage;
  title: string;
  dates: string[];
  rows: ExportRow[];
  disclaimer: string;
};

export async function makeRecapPng(card: RecapCard) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const context = canvas.getContext("2d");
  if (!context) throw Error("Canvas unavailable");
  const image = new Image();
  image.src = art;
  await Promise.all([image.decode(), document.fonts.ready]);
  const scale = Math.max(canvas.width / image.width, canvas.height / image.height);
  context.drawImage(
    image,
    (canvas.width - image.width * scale) / 2,
    (canvas.height - image.height * scale) / 2,
    image.width * scale,
    image.height * scale,
  );
  context.fillStyle = "rgb(16 12 14 / 0.72)";
  context.fillRect(0, 0, canvas.width, canvas.height);

  const rtl = card.language === "ar";
  const left = 76;
  const right = canvas.width - left;
  const width = right - left;
  const start = rtl ? right : left;
  const end = rtl ? left : right;
  const font = '"Inter Variable", "IBM Plex Sans Arabic", system-ui, sans-serif';
  const symbol = new Path2D(
    new DOMParser()
      .parseFromString(dirhamArt, "image/svg+xml")
      .querySelector("path")
      ?.getAttribute("d") ?? "",
  );

  const paint = (
    value: string,
    x: number,
    y: number,
    size: number,
    weight = 500,
    ending = false,
  ) => {
    context.font = `${weight} ${size}px ${font}`;
    context.direction = rtl ? "rtl" : "ltr";
    context.textAlign = rtl !== ending ? "right" : "left";
    context.fillText(value, x, y, width);
  };
  const paintAmount = (value: number, y: number) => {
    const { amount } = appMoney(value, "AED", false, card.language);
    context.font = `700 47px ${font}`;
    context.textAlign = "left";
    context.direction = "ltr";
    const signWidth = 40;
    const gap = 9;
    const x = rtl ? end : end - context.measureText(amount).width - signWidth - gap;
    context.fillText(amount, x + signWidth + gap, y);
    context.save();
    context.translate(x, y - 34);
    context.scale(0.04, 0.04);
    context.fill(symbol);
    context.restore();
  };
  context.fillStyle = "#fff";
  paint("Trade Republic", start, 190, 41, 740);
  paint(card.title, start, 410, 98, 740);
  context.fillStyle = "#e6e6e6";
  card.dates.filter(Boolean).forEach((date, index) => paint(date, start, 500 + index * 64, 42));
  card.rows.forEach((row, index) => {
    const y = 735 + index * 213;
    context.fillStyle = "#fff";
    paint(row.label, start, y, 52, 650);
    if (typeof row.value === "number") paintAmount(row.value, y);
    else paint(row.value, end, y, 47, 650, true);
    context.fillStyle = "rgb(255 255 255 / 0.3)";
    context.fillRect(left, y + 67, width, 2);
  });
  context.fillStyle = "#e6e6e6";
  paint(card.disclaimer, start, 1745, 28);
  return new Promise<File>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(new File([blob], "january-recap.png", { type: "image/png" }));
      else reject(Error("PNG unavailable"));
    }, "image/png");
  });
}
