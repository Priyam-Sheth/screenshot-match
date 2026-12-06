import type { Fils } from "@/data/scenarios";
import { appMoney } from "@/lib/app-money";
export function formatMoney(amount: Fils, options: { signed?: boolean } = {}) {
  if (!Number.isSafeInteger(amount)) throw new RangeError("Money must be a whole number of fils.");
  return appMoney(amount, "AED", options.signed, "en", true);
}
