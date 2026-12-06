import type { Story } from "./scenarios";

export type UaePassVerification = {
  verifiedDate: string;
  address: string;
  employer: string;
};

// All of the identity details belong to the two fictional prototype accounts.
export const demoIdentities = {
  arjun: {
    nameArabic: "أرجون مينون",
    emiratesId: "784-1997-3170624-8",
    nationality: "Indian",
    birthDate: "1997-09-11",
    mobile: "+971 50 ••• 4417",
    email: "arjun.menon@example.test",
    employer: "Acme Technologies LLC",
  },
  farah: {
    nameArabic: "فرح خان",
    emiratesId: "784-1988-9416037-2",
    nationality: "Pakistani",
    birthDate: "1988-08-21",
    mobile: "+971 52 ••• 6923",
    email: "farah.khan@example.test",
    employer: "Crescent Media LLC",
  },
} as const satisfies Record<Story, Record<string, string>>;

export function maskEmiratesId(id: string) {
  return id.replace(/-\d{7}-\d$/, "-•••••••-•");
}

export function maskIban(iban: string) {
  return `${iban.slice(0, 4)} •••• •••• •••• •••• ${iban.slice(-3)}`;
}
