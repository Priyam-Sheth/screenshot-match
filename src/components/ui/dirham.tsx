import { useId, type ReactNode } from "react";
import source from "@/assets/uae-dirham.svg?raw";

// Keep the published vector's geometry. Optical weights adjust the fill, without an outline.
const artwork = /<path\b[^>]*\bd="([^"]+)"/.exec(source)?.[1];
const thickness = { 400: 1.5, 500: 4, 600: 9, 740: 14 } as const;
type DirhamWeight = keyof typeof thickness;

export function Dirham({ weight = 500 }: { weight?: DirhamWeight }) {
  const id = useId();
  return (
    <svg className="uae-dirham" viewBox="-16 -16 1032 902" aria-hidden="true" focusable="false">
      {weight !== 400 && (
        <defs>
          <filter id={id} x="-5%" y="-5%" width="110%" height="110%">
            <feMorphology operator="dilate" radius={thickness[weight] - thickness[400]} />
          </filter>
        </defs>
      )}
      <path d={artwork} fill="currentColor" filter={weight === 400 ? undefined : `url(#${id})`} />
    </svg>
  );
}

export function DirhamDigits({
  sign,
  children,
  weight,
}: {
  sign?: string;
  children: ReactNode;
  weight?: DirhamWeight;
}) {
  return (
    <bdi dir="ltr" className="uae-money-unit">
      {sign}
      <Dirham {...(weight ? { weight } : {})} />
      {"\u2009"}
      {children}
    </bdi>
  );
}
