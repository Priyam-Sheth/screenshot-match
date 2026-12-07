import { useEffect, useRef, useState } from "react";
import { QrCode } from "@phosphor-icons/react/dist/csr/QrCode";
import { FaceDialog } from "@/components/layouts/app-device";
import {
  AmountText,
  Button,
  Group,
  ListRow,
  Monogram,
  Sheet,
  SuccessCheck,
  SwipeToConfirm,
} from "@/components/ui/app-kit";
import {
  aaniContact,
  aaniContacts,
  equalAaniShares,
  findAaniContact,
  type AaniContact,
  type AaniTransfer,
} from "@/data/aani";
import { useCopy } from "@/i18n/language";
import { aaniActivity } from "@/state/aani";
import { useAppStore, useWallet } from "@/state/store";
import { Action, DetailLine, Keypad, NumberField, Screen } from "./shared";
import { BrandLogo } from "./brand-logo";

type ContactId = AaniContact["id"];
export type AaniMode = "send" | "request" | "split" | "incoming";
const toFils = (raw: string) =>
  /^\d{0,7}(\.\d{0,2})?$/.test(raw) ? Math.round(Number(raw) * 100) : 0;

function AaniMark() {
  return <img className="fs-aani-mark" src="/logos/aani.svg" alt="Aani" width={76} height={36} />;
}

export function SendOptions() {
  return (
    <Screen title="Send money" back="/app/payments">
      <Group>
        <ListRow
          title="To someone in the UAE"
          subtitle="Aani · instant"
          leading={<AaniMark />}
          to="/app/payments/aani"
        />
        <ListRow title="Abroad" subtitle="Family transfers" to="/app/payments/send-abroad" />
      </Group>
      <Action to="/app/payments/aani?mode=request" secondary>
        Request money
      </Action>
    </Screen>
  );
}

async function decodeQr(file: File) {
  const [image, { default: jsQR }] = await Promise.all([createImageBitmap(file), import("jsqr")]);
  try {
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d");
    if (!context) return undefined;
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    const result = jsQR(pixels.data, pixels.width, pixels.height)?.data;
    return result && findAaniContact(result.replace(/^tel:/i, ""));
  } finally {
    image.close();
  }
}

function Recipient({ contact }: { contact: AaniContact }) {
  const t = useCopy();
  return (
    <ListRow
      title={<bdi>{t(contact.name)}</bdi>}
      subtitle={contact.bank}
      leading={<BrandLogo brand={contact.bank} />}
    />
  );
}

export function AaniFlow({
  mode,
  transaction,
  request,
}: {
  mode: AaniMode;
  transaction?: string | undefined;
  request?: string | undefined;
}) {
  const t = useCopy();
  const wallet = useWallet();
  const incoming = aaniActivity(wallet).find(
    (item) => item.id === request && item.direction === "incoming",
  );
  const source = wallet.history.find(
    (item) => item.id === transaction && item.kind === "Card" && item.amount < 0,
  );
  const [stage, setStage] = useState<"contact" | "amount" | "review" | "sending" | "done">(
    mode === "incoming" ? "review" : "contact",
  );
  const [contacts, setContacts] = useState<ContactId[]>([]);
  const [phone, setPhone] = useState("");
  const [manual, setManual] = useState(false);
  const [qr, setQr] = useState(false);
  const [error, setError] = useState("");
  const [raw, setRaw] = useState("");
  const [custom, setCustom] = useState(false);
  const [shares, setShares] = useState<Partial<Record<ContactId, string>>>({});
  const [face, setFace] = useState(false);
  const [declined, setDeclined] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  const split = mode === "split";
  const spending = mode === "send" || mode === "incoming";
  const contact = incoming
    ? aaniContact(incoming.contact)
    : contacts[0]
      ? aaniContact(contacts[0])
      : undefined;
  const amount = incoming?.amount ?? (split ? -(source?.amount ?? 0) : toFils(raw));
  const distribution = custom
    ? contacts.map((contact) => ({ contact, amount: toFils(shares[contact] ?? "") }))
    : equalAaniShares(amount, contacts);
  const valid =
    amount > 0 &&
    (split
      ? distribution.length >= 2 &&
        distribution.every((item) => item.amount > 0) &&
        distribution.reduce((sum, item) => sum + item.amount, 0) === amount
      : Boolean(contact) && (!spending || amount <= wallet.cash));
  const title =
    mode === "request"
      ? "Request money"
      : split
        ? "Split a bill"
        : mode === "incoming"
          ? "Money request"
          : "Send with Aani";
  const back = source
    ? `/app/payments/transaction/${source.id}`
    : mode === "incoming"
      ? "/app/payments/tracking"
      : "/app/payments/send";
  const select = (id: ContactId) => {
    setError("");
    if (split)
      setContacts((selected) =>
        selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id],
      );
    else {
      setContacts([id]);
      setStage("amount");
    }
  };
  const complete = (accept = true) => {
    const app = useAppStore.getState();
    const result = incoming
      ? app.resolveAani(incoming.id, accept)
      : mode === "send" && contact
        ? app.sendAani({ contact: contact.id, amount })
        : split || (mode === "request" && contact)
          ? app.requestAani(distribution, source?.id)
          : false;
    setFace(false);
    if (!result) {
      setError("Review the details and try again.");
      return;
    }
    if (mode === "send") {
      setStage("sending");
      timer.current = setTimeout(() => setStage("done"), 2300);
    } else {
      setDeclined(!accept);
      setStage("done");
    }
  };

  if ((split && !source) || (mode === "incoming" && !incoming))
    return (
      <Screen title={title} back={back}>
        <p>{t("This payment is unavailable.")}</p>
      </Screen>
    );

  return (
    <Screen title={title} back={back} actions={<AaniMark />}>
      {stage === "contact" && (
        <>
          {source && (
            <p className="fs-block">
              <bdi>{source.title}</bdi> · <AmountText value={amount} />
            </p>
          )}
          <Group title={split ? "Choose 2 to 4 contacts" : "Choose a contact"}>
            {aaniContacts.map((item) => (
              <ListRow
                key={item.id}
                title={<bdi>{t(item.name)}</bdi>}
                subtitle={
                  <bdi dir="ltr">
                    {item.phone.replace(/^(\+971)(\d\d)(\d\d\d)(\d{4})$/, "$1 $2 $3 $4")}
                  </bdi>
                }
                leading={<Monogram text={item.name[0]!} neutral />}
                trailing={
                  split ? (
                    <input
                      type="checkbox"
                      className="fs-aani-check"
                      checked={contacts.includes(item.id)}
                      aria-label={t("Select {name}", { name: t(item.name) })}
                      onChange={() => select(item.id)}
                    />
                  ) : undefined
                }
                onClick={split ? undefined : () => select(item.id)}
              />
            ))}
          </Group>
          {split ? (
            <Button disabled={contacts.length < 2} onClick={() => setStage("amount")}>
              {t("Continue")}
            </Button>
          ) : (
            <div className="fs-actions">
              <Button
                variant="secondary"
                onClick={() => {
                  setManual(!manual);
                  setError("");
                }}
              >
                {t("Enter a mobile number")}
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setError("");
                  setQr(true);
                }}
              >
                <QrCode size={18} aria-hidden="true" /> {t("Scan QR")}
              </Button>
            </div>
          )}
          {manual && (
            <form
              className="fs-fields"
              onSubmit={(event) => {
                event.preventDefault();
                const found = findAaniContact(phone);
                if (found) select(found.id);
                else setError("Use a demo UAE mobile number from the contact list.");
              }}
            >
              <label className="fs-field">
                {t("UAE mobile number")}
                <input
                  dir="ltr"
                  type="tel"
                  autoComplete="off"
                  value={phone}
                  placeholder="+971"
                  onChange={(event) => setPhone(event.target.value)}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "aani-error" : undefined}
                />
              </label>
              <Button variant="secondary">{t("Confirm recipient")}</Button>
            </form>
          )}
          <Sheet
            title="Scan an Aani QR"
            open={qr}
            onOpenChange={(open) => {
              setQr(open);
              if (!open) setError("");
            }}
          >
            <p>{t("Take a picture or choose an image of a demo Aani QR.")}</p>
            <label className="fs-field">
              {t("QR image")}
              <input
                aria-describedby={error ? "aani-qr-error" : undefined}
                aria-invalid={Boolean(error)}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  let found: AaniContact | "" | undefined;
                  try {
                    found = await decodeQr(file);
                  } catch {
                    found = undefined;
                  }
                  if (found) {
                    select(found.id);
                    setQr(false);
                  } else setError("Use a clear QR image for one of the demo contacts.");
                }}
              />
            </label>
            {error && (
              <p role="alert" id="aani-qr-error" className="fs-error">
                {t(error)}
              </p>
            )}
          </Sheet>
        </>
      )}
      {stage === "amount" && (
        <>
          {split ? (
            <>
              <div className="fs-actions">
                <Button
                  variant={custom ? "secondary" : "primary"}
                  aria-pressed={!custom}
                  onClick={() => setCustom(false)}
                >
                  {t("Split equally")}
                </Button>
                <Button
                  variant={custom ? "primary" : "secondary"}
                  aria-pressed={custom}
                  onClick={() => {
                    setShares(
                      Object.fromEntries(
                        equalAaniShares(amount, contacts).map((part) => [
                          part.contact,
                          String(part.amount / 100),
                        ]),
                      ),
                    );
                    setCustom(true);
                  }}
                >
                  {t("Custom amounts")}
                </Button>
              </div>
              {custom ? (
                distribution.map((part) => (
                  <NumberField
                    key={part.contact}
                    label={t("{name} in dirhams", { name: t(aaniContact(part.contact).name) })}
                    value={shares[part.contact] ?? ""}
                    setValue={(value) =>
                      setShares((current) => ({ ...current, [part.contact]: value }))
                    }
                  />
                ))
              ) : (
                <Group>
                  {distribution.map((part) => (
                    <ListRow
                      key={part.contact}
                      title={<bdi>{t(aaniContact(part.contact).name)}</bdi>}
                      trailing={<AmountText value={part.amount} />}
                    />
                  ))}
                </Group>
              )}
              {!valid && (
                <p className="fs-error">
                  {t("Match the full bill total.")} <AmountText value={amount} />
                </p>
              )}
            </>
          ) : (
            <>
              {contact && (
                <Group>
                  <Recipient contact={contact} />
                </Group>
              )}
              <p className="fs-price-title">
                <AmountText value={amount} roll />
              </p>
              <NumberField
                label="Amount in dirhams"
                value={raw}
                setValue={(value) => setRaw(value)}
                error={
                  spending && amount > wallet.cash
                    ? "Use an amount within your available cash."
                    : ""
                }
              />
              <Keypad value={raw} onValue={setRaw} over={spending && amount > wallet.cash} />
            </>
          )}
          <Button disabled={!valid} onClick={() => setStage("review")}>
            {t("Review")}
          </Button>
        </>
      )}
      {stage === "review" && (
        <>
          {split ? (
            <Group>
              {distribution.map((part) => (
                <ListRow
                  key={part.contact}
                  title={<bdi>{t(aaniContact(part.contact).name)}</bdi>}
                  trailing={<AmountText value={part.amount} />}
                />
              ))}
            </Group>
          ) : (
            contact && (
              <Group>
                <Recipient contact={contact} />
              </Group>
            )
          )}
          <p className="fs-price-title">
            <AmountText value={amount} />
          </p>
          <dl className="fs-block">
            <DetailLine label="Fee · Example">
              <AmountText value={0} />
            </DetailLine>
          </dl>
          <p className="fs-muted">{t("Limits set by your bank apply")}</p>
          {incoming && incoming.status !== "pending" ? (
            <p>{t(aaniStatus[incoming.status])}</p>
          ) : spending ? (
            <>
              <SwipeToConfirm
                label={incoming ? "Swipe to pay request" : "Swipe to send"}
                disabled={!valid}
                onConfirm={() => setFace(true)}
              />
              {incoming && (
                <Button variant="secondary" onClick={() => complete(false)}>
                  {t("Decline request")}
                </Button>
              )}
            </>
          ) : (
            <Button disabled={!valid} onClick={() => complete()}>
              {t(split ? "Send requests" : "Send request")}
            </Button>
          )}
          {face && <FaceDialog onCancel={() => setFace(false)} onConfirm={() => complete()} />}
        </>
      )}
      {stage === "sending" && <p role="status">{t("Sending with Aani…")}</p>}
      {stage === "done" && (
        <>
          <SuccessCheck />
          <p role="status" className="fs-price-title">
            {t(
              declined
                ? "Request declined"
                : spending
                  ? "Sent instantly"
                  : split
                    ? "Requests sent"
                    : "Request sent",
            )}
          </p>
          <Action to="/app/payments/tracking">{t("View transfers")}</Action>
        </>
      )}
      {error && !qr && (
        <p className="fs-error" id="aani-error" role="alert">
          {t(error)}
        </p>
      )}
    </Screen>
  );
}

const aaniStatus: Record<AaniTransfer["status"], string> = {
  pending: "Pending",
  sent: "Sent instantly",
  received: "Received",
  paid: "Paid",
  declined: "Request declined",
};

export function AaniTransfers() {
  const t = useCopy();
  const wallet = useWallet();
  return (
    <Group title="Aani">
      {aaniActivity(wallet).map((item) => (
        <ListRow
          key={item.id}
          title={item.label ?? <bdi>{t(aaniContact(item.contact).name)}</bdi>}
          subtitle={`${t(item.direction === "incoming" ? "Money request" : item.direction === "request" ? "Requested" : "Aani")} · ${t(aaniStatus[item.status])}`}
          trailing={<AmountText value={item.amount} />}
          to={
            item.direction === "incoming"
              ? `/app/payments/aani?mode=incoming&request=${item.id}`
              : item.direction === "request"
                ? undefined
                : `/app/payments/transaction/${item.id}`
          }
        />
      ))}
    </Group>
  );
}
