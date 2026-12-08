import type { Recipient } from "@/data/app-demo";

export function RecipientFlag({ currency }: { currency: Recipient["currency"] }) {
  return (
    <span aria-hidden="true" className={`fs-country fs-country-${currency.toLowerCase()}`}>
      <i />
      <i />
      <i />
    </span>
  );
}
