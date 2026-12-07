import type { Transaction } from "./app-demo";

export const aaniContacts = [
  { id: "ahmed", name: "Ahmed R.", phone: "+971501120417", bank: "Emirates NBD" },
  { id: "mariam", name: "Mariam A.", phone: "+971552760318", bank: "Dubai Islamic Bank" },
  { id: "omar", name: "Omar H.", phone: "+971563440242", bank: "ADCB" },
  { id: "noor", name: "Noor K.", phone: "+971521690531", bank: "Mashreq" },
] as const;
export type AaniContact = (typeof aaniContacts)[number];
export type AaniMode = "send" | "request" | "split" | "incoming";
export type AaniShare = { contact: AaniContact["id"]; amount: number };
export type AaniTransfer = AaniShare & {
  id: string;
  direction: "send" | "request" | "incoming" | "receive";
  status: "pending" | "sent" | "received" | "paid" | "declined";
  date: string;
  source?: string;
  label?: string;
};
export const aaniStatus: Record<AaniTransfer["status"], string> = {
  pending: "Pending",
  sent: "Sent instantly",
  received: "Received",
  paid: "Paid",
  declined: "Request declined",
};

export const aaniContact = (id: AaniContact["id"]) =>
  aaniContacts.find((entry) => entry.id === id)!;

export function findAaniContact(value: string) {
  const phone = value
    .replace(/[\s()-]/g, "")
    .replace(/^00971/, "+971")
    .replace(/^0(?=5)/, "+971");
  return aaniContacts.find((entry) => entry.phone === phone);
}

export function aaniTransaction(transfer: AaniTransfer): Transaction {
  const contact = aaniContact(transfer.contact);
  return {
    id: transfer.id,
    title: transfer.label ?? contact.name,
    descriptor: contact.bank,
    date: transfer.date,
    time: "2:32 PM",
    category: "Aani instant payment",
    monogram: contact.name.slice(0, 1),
    hue: 151,
    amount: transfer.direction === "receive" ? transfer.amount : -transfer.amount,
    kind: "Transfers",
  };
}

export function equalAaniShares(
  amount: number,
  contacts: readonly AaniContact["id"][],
): AaniShare[] {
  if (!contacts.length) return [];
  const share = Math.floor(amount / contacts.length);
  const remainder = amount % contacts.length;
  return contacts.map((contact, index) => ({ contact, amount: share + Number(index < remainder) }));
}

export const seedAani: AaniTransfer[] = [
  {
    id: "aani-dinner",
    contact: "ahmed",
    amount: 8_500,
    direction: "send",
    status: "sent",
    date: "2026-12-22",
    label: "Dinner split · Aani",
  },
  {
    id: "aani-coffee",
    contact: "noor",
    amount: 4_800,
    direction: "receive",
    status: "received",
    date: "2026-12-20",
    label: "Coffee · Aani",
  },
  {
    id: "aani-cab-request",
    contact: "mariam",
    amount: 3_750,
    direction: "incoming",
    status: "pending",
    date: "2026-12-24",
    label: "Taxi share · Aani",
  },
];
