import { AmountText, Group, ListRow } from "@/components/ui/app-kit";
import { RecipientAvatar } from "@/components/foundation/recipient-flag";
import { aaniContact } from "@/data/aani";
import type { Recipient, Transaction } from "@/data/app-demo";
import { aaniActivity } from "@/state/aani";
import { useWallet } from "@/state/store";

type TransferRow = {
  transaction: Transaction;
  method: "Aani" | "Abroad";
  contact: { name: string; currency: Recipient["currency"] | "AED" };
  path: string;
};

export function RecentTransfers() {
  const wallet = useWallet();
  const local = aaniActivity(wallet);
  const transfers = wallet.history
    .flatMap<TransferRow>((transaction) => {
      if (transaction.kind !== "Transfers") return [];
      const abroad = wallet.transfers.find(({ id }) => id === transaction.id);
      if (abroad)
        return [
          {
            transaction,
            method: "Abroad",
            contact: abroad.recipient,
            path: `/app/payments/tracking/${transaction.id}`,
          },
        ];
      const aani = local.find(({ id }) => id === transaction.id);
      if (!aani) return [];
      return [
        {
          transaction,
          method: "Aani",
          contact: { name: aaniContact(aani.contact).name, currency: "AED" },
          path: `/app/payments/transaction/${transaction.id}`,
        },
      ];
    })
    .sort((a, b) => b.transaction.date.localeCompare(a.transaction.date))
    .slice(0, 3);

  if (!transfers.length) return null;
  return (
    <Group title="Recent transfers">
      {transfers.map(({ transaction, method, contact, path }) => (
        <ListRow
          key={transaction.id}
          title={contact.name}
          subtitle={method}
          leading={<RecipientAvatar name={contact.name} currency={contact.currency} />}
          trailing={<AmountText value={transaction.amount} signed />}
          to={path}
        />
      ))}
    </Group>
  );
}
