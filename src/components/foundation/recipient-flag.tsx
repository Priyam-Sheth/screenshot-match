import type { Recipient } from "@/data/app-demo";

type RecipientCurrency = Recipient["currency"] | "AED";

export function RecipientFlag({ currency }: { currency: RecipientCurrency }) {
  return (
    <span aria-hidden="true" className={`fs-country fs-country-${currency.toLowerCase()}`}>
      <i />
      <i />
      <i />
    </span>
  );
}

export function RecipientAvatar({ name, currency }: { name: string; currency: RecipientCurrency }) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  return (
    <span className="fs-recipient-avatar" aria-hidden="true">
      <bdi>{initials}</bdi>
      <RecipientFlag currency={currency} />
    </span>
  );
}
