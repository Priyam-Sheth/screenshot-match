import { useCopy, useLanguage } from "@/i18n/language";
import { useState } from "react";
import { CalendarCheck } from "@phosphor-icons/react/dist/csr/CalendarCheck";
import { FileText } from "@phosphor-icons/react/dist/csr/FileText";
import { Gear } from "@phosphor-icons/react/dist/csr/Gear";
import { Question } from "@phosphor-icons/react/dist/csr/Question";
import { ShieldCheck } from "@phosphor-icons/react/dist/csr/ShieldCheck";
import { SignOut } from "@phosphor-icons/react/dist/csr/SignOut";
import { UserCircle } from "@phosphor-icons/react/dist/csr/UserCircle";
import { useNavigate } from "@tanstack/react-router";
import {
  AmountText,
  Button,
  Group,
  ListRow,
  Monogram,
  SegmentedControl,
  Sheet,
  Switch,
} from "@/components/ui/app-kit";
import { profiles } from "@/data/app-demo";
import { demoIdentities, maskEmiratesId, maskIban } from "@/data/uae-identity";
import { activityLogSeed, potNames, type HalalChoice } from "@/data/scenarios";
import { useAppStore, useWallet } from "@/state/store";
import { Action, CopyValue, DetailLine, Screen } from "./shared";
import { DocumentPreview } from "./document-preview";

const faqs = [
  [
    "How is my payday plan calculated?",
    "Your Bills and Home costs come first. Safety builds towards three months of essentials. You choose how much to put into Grow.",
  ],
  [
    "What fees do I pay?",
    "Review shows the plan fee and any fund and currency costs in AED before you approve.",
  ],
  [
    "Can my investment lose value?",
    "Yes. Investments can fall. The examples show the bad year first.",
  ],
  [
    "How do I check Trade Republic?",
    "Look us up on the CMA register. Licence details are published at launch.",
  ],
  ["Can I speak to someone?", "Chat and phone support details are published at launch."],
] as const;
const documents = ["November 2026", "October 2026", "September 2026"] as const;

export function Profile({ view }: { view?: string }) {
  const t = useCopy();
  const language = useLanguage();
  const story = useAppStore((state) => state.story);
  const wallet = useWallet();
  const profile = profiles[story];
  const reducedMotion = useAppStore((state) => state.reduceMotion);
  const transparency = useAppStore((state) => state.reduceTransparency);
  const faceId = useAppStore((state) => state.faceId);
  const passcodeConfigured = useAppStore((state) => state.passcodeConfigured);
  const alerts = useAppStore((state) => state.notificationsEnabled);
  const change = useAppStore((state) => state.setPreferences);
  const [detail, setDetail] = useState<"passcode" | "iban" | "chat" | null>(null);
  const [statement, setStatement] = useState<string | null>(null);
  const [passcode, setPasscode] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState("");
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();
  const mask = maskIban(profile.iban);
  if (view === "details")
    return (
      <Screen title="Personal details" back="/app/profile">
        <dl className="fs-block">
          <DetailLine label="Account holder">{profile.name}</DetailLine>
          <DetailLine label="Address">{wallet.uaePass?.address ?? profile.address}</DetailLine>
          <DetailLine label="Account currency">{t("UAE dirham")}</DetailLine>
          {wallet.uaePass && (
            <>
              <DetailLine label="Emirates ID number">
                <bdi dir="ltr">{maskEmiratesId(demoIdentities[story].emiratesId)}</bdi>
              </DetailLine>
              <DetailLine label="Employer">{wallet.uaePass.employer}</DetailLine>
            </>
          )}
        </dl>
      </Screen>
    );
  if (view === "documents")
    return (
      <Screen title="Documents and statements" back="/app/profile">
        <Group title="Monthly statements">
          {documents.map((month) => (
            <ListRow
              key={month}
              title={month}
              subtitle="Account statement"
              leading={<FileText />}
              onClick={() => setStatement(month)}
              arrow
            />
          ))}
        </Group>
        <Sheet
          title="Statement preview"
          open={statement !== null}
          onOpenChange={(open) => {
            if (!open) setStatement(null);
          }}
        >
          {statement && (
            <DocumentPreview
              title="Account statement"
              filename={`statement-${statement.toLowerCase().replace(" ", "-")}.pdf`}
              lines={[
                statement,
                profile.name,
                `IBAN ${profile.iban.slice(0, 4)} XXXX XXXX XXXX XXXX ${profile.iban.slice(-3)}`,
                "Account currency AED",
                "Example statement",
              ]}
            />
          )}
          <Button variant="secondary" onClick={() => setStatement(null)}>
            {t("Done")}
          </Button>
        </Sheet>
      </Screen>
    );
  if (view === "tax")
    return (
      <Screen title="Tax and residency" back="/app/profile">
        <dl>
          <DetailLine label="Country of residence">{t("United Arab Emirates")}</DetailLine>
          <DetailLine label="Tax residency">{t("United Arab Emirates · Demo")}</DetailLine>
        </dl>
      </Screen>
    );
  if (view === "appearance")
    return (
      <Screen title="Appearance" back="/app/profile">
        <Group>
          <ListRow
            title="Reduce motion"
            trailing={
              <Switch
                aria-label="Reduce motion"
                checked={reducedMotion}
                onCheckedChange={(reduceMotion) => change({ reduceMotion })}
              />
            }
          />
          <ListRow
            title="Reduce transparency"
            trailing={
              <Switch
                aria-label="Reduce transparency"
                checked={transparency}
                onCheckedChange={(reduceTransparency) => change({ reduceTransparency })}
              />
            }
          />
        </Group>
      </Screen>
    );
  if (view === "language")
    return (
      <Screen title="Language" back="/app/profile">
        <SegmentedControl
          label="Language"
          options={["en", "ar"] as const}
          value={language}
          onChange={(value) => change({ language: value })}
          getLabel={(value) =>
            value === "ar" ? <span lang="ar">العربية</span> : <span lang="en">English</span>
          }
        />
      </Screen>
    );
  if (view === "devices")
    return (
      <Screen title="Trusted devices" back="/app/profile">
        <Group>
          <ListRow
            title="This iPhone"
            subtitle="Dubai · Current device"
            leading={<ShieldCheck />}
          />
        </Group>
      </Screen>
    );
  if (view === "plan")
    return (
      <Screen title="Plan settings" back="/app/profile">
        <Group>
          <ListRow title="Limits" to="/app/payday/limits" />
          <ListRow
            title="Connected bank"
            subtitle={wallet.bank ? `${wallet.bank} via AlTareq` : "No bank connected"}
            trailing={
              wallet.bank ? (
                <Button
                  variant="text"
                  onClick={() =>
                    useAppStore.getState().updateWallet({ bank: null, connected: false })
                  }
                >
                  {t("Disconnect")}
                </Button>
              ) : null
            }
          />
          <ListRow
            title="Pause the copilot"
            trailing={
              <Switch
                aria-label="Pause the copilot"
                checked={wallet.paused}
                onCheckedChange={(paused) => useAppStore.getState().updateWallet({ paused })}
              />
            }
          />
          <ListRow
            title="Skip next month"
            trailing={
              <Switch
                aria-label="Skip next month"
                checked={wallet.skipped}
                onCheckedChange={(skipped) => useAppStore.getState().updateWallet({ skipped })}
              />
            }
          />
        </Group>
        {wallet.paused && (
          <p className="fs-muted" role="status">
            {t("Copilot paused. Nothing moves until you resume it.")}
          </p>
        )}
        {wallet.skipped && (
          <p className="fs-muted" role="status">
            {t("Next month skipped. Your plan resumes on 28 Feb.")}
          </p>
        )}
        <Group title="Copilot activity">
          {activityLogSeed.map((entry) => (
            <ListRow
              key={entry.action}
              title={
                entry.amount === undefined ? (
                  entry.action
                ) : (
                  <>
                    {entry.action} <AmountText value={entry.amount} />{" "}
                    {entry.pot ? potNames[entry.pot] : ""}
                  </>
                )
              }
              subtitle={`${entry.date} · ${entry.actor} · ${entry.reason}`}
            />
          ))}
        </Group>
      </Screen>
    );
  if (view === "help")
    return (
      <Screen title="Help" back="/app/profile">
        {faqs.map(([question, answer]) => (
          <details className="fs-disclosure" key={question}>
            <summary>{t(question)}</summary>
            <p>{t(answer)}</p>
          </details>
        ))}
        <Button onClick={() => setDetail("chat")}>{t("Chat with us")}</Button>
        <Sheet
          title="Chat"
          open={detail === "chat"}
          onOpenChange={(open) => {
            if (!open) setDetail(null);
          }}
        >
          {sent && (
            <div role="log" className="fs-block">
              <p>{sent}</p>
              <p>{t("Support details are published at launch.")}</p>
            </div>
          )}
          <form
            className="fs-form"
            onSubmit={(event) => {
              event.preventDefault();
              if (message.trim()) {
                setSent(message.trim());
                setMessage("");
              }
            }}
          >
            <label className="fs-field">
              {t("Message")}
              <input value={message} onChange={(event) => setMessage(event.target.value)} />
            </label>
            <Button type="submit" disabled={!message.trim()}>
              {t("Send")}
            </Button>
          </form>
        </Sheet>
      </Screen>
    );
  if (view === "legal")
    return (
      <Screen title="About" back="/app/profile">
        <p>{t("Prototype with demo data. Not an offer of financial services.")}</p>
        <p className="fs-muted">{t("Full legal and licence details are published at launch.")}</p>
        <p>{t("The dirham sign: introduced by the Central Bank of the UAE, March 2025.")}</p>
        <p className="fs-muted">
          {t(
            "Trademarks belong to their owners. They identify companies in this non-commercial student prototype.",
          )}
        </p>
      </Screen>
    );
  return (
    <Screen title="Profile">
      <Group>
        <ListRow
          title={profile.name}
          subtitle="Personal account"
          leading={<Monogram text={profile.initials} neutral />}
        />
      </Group>
      <Group title="Account">
        {wallet.uaePass && (
          <ListRow
            title="Verified with UAE PASS"
            subtitle={new Intl.DateTimeFormat(language === "ar" ? "ar-AE" : "en-GB", {
              dateStyle: "medium",
              calendar: "gregory",
              numberingSystem: "latn",
              timeZone: "UTC",
            }).format(new Date(wallet.uaePass.verifiedDate))}
            leading={<ShieldCheck size={20} />}
          />
        )}
        <ListRow
          title="Personal details"
          leading={<UserCircle size={20} />}
          to="/app/profile/details"
        />
        <ListRow
          title="IBAN"
          subtitle={<bdi dir="ltr">{mask}</bdi>}
          onClick={() => setDetail("iban")}
          arrow
        />
        <ListRow
          title="Documents and statements"
          leading={<FileText size={20} />}
          to="/app/profile/documents"
        />
        <ListRow title="Tax and residency" to="/app/profile/tax" />
      </Group>
      <Group title="Security">
        <ListRow
          title="Face ID"
          trailing={
            <Switch
              aria-label="Face ID"
              checked={faceId}
              onCheckedChange={(value) => change({ faceId: value })}
            />
          }
        />
        <ListRow
          title="Change passcode"
          subtitle={passcodeConfigured ? "Configured" : undefined}
          onClick={() => {
            setPasscode("");
            setDetail("passcode");
          }}
          arrow
        />
        <ListRow
          title="Trusted devices"
          leading={<ShieldCheck size={20} />}
          to="/app/profile/devices"
        />
      </Group>
      <Group title="Preferences">
        <ListRow
          title="Notifications"
          trailing={
            <Switch
              aria-label="Notifications"
              checked={alerts}
              onCheckedChange={(notificationsEnabled) => change({ notificationsEnabled })}
            />
          }
        />
        <ListRow
          title="Halal only"
          trailing={
            <Switch
              aria-label="Halal only"
              checked={wallet.halal === "yes"}
              onCheckedChange={(value) => {
                const halal: HalalChoice = value ? "yes" : "no";
                useAppStore.getState().updateWallet({
                  halal,
                  managed: wallet.managed ? { ...wallet.managed, halal: value } : null,
                });
              }}
            />
          }
        />
        <ListRow title="Appearance" leading={<Gear size={20} />} to="/app/profile/appearance" />
        <ListRow
          title="Language"
          trailing={language === "ar" ? <span lang="ar">العربية</span> : "English"}
          to="/app/profile/language"
        />
      </Group>
      <Group title="Payday">
        <ListRow title="Limits" leading={<CalendarCheck size={20} />} to="/app/payday/limits" />
        <ListRow title="Plan settings" to="/app/profile/plan" />
      </Group>
      <Group title="Support">
        <ListRow title="Help" leading={<Question size={20} />} to="/app/profile/help" />
        <ListRow title="About" to="/app/profile/legal" />
      </Group>
      <Button
        variant="text"
        className="fs-destructive"
        onClick={() => {
          useAppStore.getState().setLocked(true);
          void navigate({ to: "/app/home" });
        }}
      >
        <SignOut className="fs-directional" size={20} /> {t("Log out")}
      </Button>
      <p role="status" className="fs-muted">
        {t(notice)}
      </p>
      <p className="fs-muted fs-version">{t("v1.0.0 (prototype)")}</p>
      <Sheet
        title={detail === "iban" ? "IBAN" : "Change passcode"}
        open={detail !== null}
        onOpenChange={(open) => {
          if (!open) setDetail(null);
        }}
      >
        {detail === "iban" ? (
          <>
            <p className="fs-number">
              <bdi dir="ltr">{mask}</bdi>
            </p>
            <CopyValue value={profile.iban} label="Copy IBAN" />
          </>
        ) : (
          <>
            <label className="fs-field">
              {t("New six-digit passcode")}
              <input
                type="password"
                dir="ltr"
                inputMode="numeric"
                maxLength={6}
                value={passcode}
                onChange={(event) => setPasscode(event.target.value.replace(/\D/g, ""))}
              />
            </label>
            <Button
              disabled={passcode.length !== 6}
              onClick={() => {
                change({ passcodeConfigured: true });
                setNotice("Demo passcode changed");
                setDetail(null);
                setPasscode("");
              }}
            >
              {t("Save passcode")}
            </Button>
          </>
        )}
      </Sheet>
    </Screen>
  );
}
