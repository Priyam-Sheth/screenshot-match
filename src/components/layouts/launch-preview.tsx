import appIcon from "@/assets/generated/app-icon.webp";
import wallpaper from "@/assets/generated/launch-wallpaper.webp";

export function LaunchPreview() {
  return (
    <div className="tr-launch-overlay" role="status" aria-label="Opening the app">
      <div className="tr-launch-device" aria-hidden="true">
        <img className="tr-launch-wallpaper" src={wallpaper} alt="" width={540} height={1170} />
        <div className="tr-launch-status">
          <span>9:41</span>
          <span className="tr-launch-island" />
        </div>
        <div className="tr-launch-icons">
          {["circle", "square", "lines", "diamond", "lines", "diamond", "square", "circle"].map(
            (shape, index) => (
              <span className="tr-launch-generic" data-shape={shape} key={index} />
            ),
          )}
        </div>
        <div className="tr-launch-dock">
          <img className="tr-launch-icon" src={appIcon} alt="" width={1024} height={1024} />
        </div>
        <div className="tr-launch-black">
          <img src="/logos/trade-republic.png" alt="" width={330} height={29} />
        </div>
      </div>
    </div>
  );
}
