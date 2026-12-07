import { QRCodeSVG } from "qrcode.react";

export default function AppQr({ href }: { href: string }) {
  return <QRCodeSVG value={href} size={128} marginSize={4} />;
}
