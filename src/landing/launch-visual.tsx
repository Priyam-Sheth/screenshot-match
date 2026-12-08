import type { CSSProperties } from "react";
import wallpaper from "@/assets/landing/desert-silk.webp";
import icon from "@/assets/generated/app-icon.webp";
import "./launch.css";

const shapes = ["round", "block", "lines", "diamond", "lines", "round", "diamond", "block"];

export default function LaunchVisual({ x, y, scale }: { x: number; y: number; scale: number }) {
  const start = {
    "--launch-x": `${x}px`,
    "--launch-y": `${y}px`,
    "--launch-scale": scale,
  } as CSSProperties;
  return (
    <div className="landing-launch-stage" style={start} aria-hidden="true">
      <div className="landing-launch-device" dir="ltr">
        <img className="landing-launch-wallpaper" src={wallpaper} width={432} height={936} alt="" />
        <span className="landing-launch-time">9:41</span>
        <span className="landing-launch-island" />
        <div className="landing-launch-icons">
          {shapes.map((shape, index) => (
            <span key={index} data-shape={shape} />
          ))}
        </div>
        <div className="landing-launch-dock">
          <img src={icon} width={144} height={144} alt="" />
        </div>
        <div className="landing-launch-open">
          <img src="/brand/trade-republic.svg" width={211} height={19} alt="" />
        </div>
      </div>
    </div>
  );
}
