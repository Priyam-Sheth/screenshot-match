import type { CSSProperties, ReactNode } from "react";
import { photoSources, type PhotoSlot } from "./photography";
import "./photograph.css";

export function Photograph({
  slot,
  alt,
  priority = false,
  children,
  overlay,
}: {
  slot: PhotoSlot;
  alt: string;
  priority?: boolean;
  children?: ReactNode;
  overlay?: ReactNode;
}) {
  const {
    src,
    srcSet,
    sizes,
    size: [width, height],
    team,
  } = photoSources(slot);
  return (
    <figure
      className="landing-photograph"
      data-photo={slot}
      data-team-photo={team || undefined}
      style={{ "--photo-aspect": width / height } as CSSProperties}
    >
      <div className="landing-photo-plane">
        <img
          className="landing-photo-image"
          src={src}
          srcSet={srcSet}
          sizes={srcSet ? sizes : undefined}
          width={width}
          height={height}
          alt={team ? "" : alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
        />
        {!team && children}
      </div>
      {overlay}
    </figure>
  );
}
