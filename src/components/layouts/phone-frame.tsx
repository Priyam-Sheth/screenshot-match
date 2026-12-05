import type { ReactNode } from "react";
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="tr-phone-stage">
      <div className="tr-phone-frame">{children}</div>
    </div>
  );
}
