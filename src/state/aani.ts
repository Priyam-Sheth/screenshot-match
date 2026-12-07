import {
  aaniContacts,
  aaniTransaction,
  seedAani,
  type AaniShare,
  type AaniTransfer,
} from "@/data/aani";
import type { Transaction } from "@/data/app-demo";

type AaniLedger = { cash: number; history: Transaction[]; aani?: AaniTransfer[] };

export const aaniActivity = (wallet: AaniLedger) => wallet.aani ?? seedAani;

const validShare = ({ contact, amount }: AaniShare) =>
  aaniContacts.some((item) => item.id === contact) && Number.isSafeInteger(amount) && amount > 0;

export function sendAani<T extends AaniLedger>(
  wallet: T,
  share: AaniShare,
  day: string,
  id: string,
): T | null {
  if (
    !validShare(share) ||
    share.amount > wallet.cash ||
    aaniActivity(wallet).some((item) => item.id === id)
  )
    return null;
  const transfer: AaniTransfer = { ...share, id, date: day, status: "sent", direction: "send" };
  return {
    ...wallet,
    cash: wallet.cash - share.amount,
    aani: [transfer, ...aaniActivity(wallet)],
    history: [aaniTransaction(transfer), ...wallet.history],
  };
}

export function requestAani<T extends AaniLedger>(
  wallet: T,
  shares: AaniShare[],
  day: string,
  id: string,
  source?: string,
): T | null {
  if (
    !shares.length ||
    shares.some((share) => !validShare(share)) ||
    new Set(shares.map((share) => share.contact)).size !== shares.length ||
    aaniActivity(wallet).some((item) => item.id.startsWith(`${id}-`))
  )
    return null;
  if (source) {
    const tx = wallet.history.find(
      (entry) => entry.id === source && entry.kind === "Card" && entry.amount < 0,
    );
    if (
      !tx ||
      shares.length < 2 ||
      shares.length > 4 ||
      shares.reduce((total, share) => total + share.amount, 0) !== -tx.amount ||
      aaniActivity(wallet).some((item) => item.source === source)
    )
      return null;
  } else if (shares.length !== 1) return null;

  const transfers = shares.map((share, index): AaniTransfer => ({
    ...share,
    id: `${id}-${index}`,
    date: day,
    status: "pending",
    direction: "request",
    ...(source ? { source, label: "Bill split · Aani" } : {}),
  }));
  return { ...wallet, aani: [...transfers, ...aaniActivity(wallet)] };
}

export function resolveAani<T extends AaniLedger>(
  wallet: T,
  id: string,
  accept: boolean,
  day: string,
): T | null {
  const activity = aaniActivity(wallet);
  const item = activity.find((transfer) => transfer.id === id);
  if (
    !item ||
    item.direction !== "incoming" ||
    item.status !== "pending" ||
    (accept && item.amount > wallet.cash)
  )
    return null;
  const resolved: AaniTransfer = { ...item, date: day, status: accept ? "paid" : "declined" };
  return {
    ...wallet,
    cash: wallet.cash - (accept ? item.amount : 0),
    aani: activity.map((entry) => (entry.id === id ? resolved : entry)),
    history: accept ? [aaniTransaction(resolved), ...wallet.history] : wallet.history,
  };
}
