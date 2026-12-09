import { useEffect, useRef, useState, type ReactNode } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { CheckCircle } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { Fingerprint } from "@phosphor-icons/react/dist/csr/Fingerprint";
import { Button, Sheet } from "@/components/ui/app-kit";
import { CardFront } from "@/components/foundation/card-front";
import { FaceDialog } from "@/components/layouts/app-device";
import { localeFor, useCopy, useLanguage } from "@/i18n/language";
import { profiles } from "@/data/app-demo";
import { demoIdentities, maskEmiratesId, maskIban } from "@/data/uae-identity";
import { useAppStore, useWallet } from "@/state/store";
import type { OnboardingStep } from "@/routes/app.onboarding";
import { CopyValue, DetailLine } from "./shared";
import { PaymentCard } from "./payment-card";
import { defaultCardStyle } from "@/data/card-style";
import dusk from "@/assets/generated/recap-dusk.webp";
import continueEn from "@/assets/uae-pass/continue-en.svg?url";
import continueAr from "@/assets/uae-pass/continue-ar.svg?url";
import signInEn from "@/assets/uae-pass/signin-en.svg?url";
import signInAr from "@/assets/uae-pass/signin-ar.svg?url";
import "./uae-pass-onboarding.css";

const disclaimer = "Prototype with illustrative data. Not an offer of financial services.";
const welcomeFinishes = ["Pearl", "Desert Gold", "Black"] as const;
const sharedDetails = [
  "Full name in English and Arabic",
  "Emirates ID number",
  "Nationality",
  "Date of birth",
  "Mobile number",
  "Email address",
] as const;
const questions = {
  tax: {
    title: "Where do you pay tax?",
    options: ["United Arab Emirates", "Another country"],
    next: "funds",
  },
  funds: {
    title: "Where does your money come from?",
    options: ["Salary", "Another source"],
    next: "pep",
  },
  pep: {
    title: "Are you a politically exposed person?",
    options: ["No", "Yes"],
    next: "ready",
  },
} as const;
type Question = keyof typeof questions;

function UaePassButton({ signIn, onClick }: { signIn: boolean; onClick: () => void }) {
  const t = useCopy();
  const language = useLanguage();
  const src = signIn
    ? language === "ar"
      ? signInAr
      : signInEn
    : language === "ar"
      ? continueAr
      : continueEn;
  return (
    <button
      type="button"
      className="uae-pass-button"
      aria-label={t(signIn ? "Sign in with UAE PASS" : "Continue with UAE PASS")}
      onClick={onClick}
    >
      <img src={src} width={language === "ar" ? 274 : 285} height={50} alt="" />
    </button>
  );
}

export function UaePassOnboarding() {
  const t = useCopy();
  const language = useLanguage();
  const navigate = useNavigate();
  const search = useSearch({ from: "/app/onboarding" });
  const story = useAppStore((state) => state.story);
  const wallet = useWallet();
  const identity = demoIdentities[story];
  const profile = profiles[story];
  const [handoff, setHandoff] = useState(false);
  const [biometric, setBiometric] = useState<"verify" | "setup" | null>(null);
  const [verified, setVerified] = useState(false);
  const [address, setAddress] = useState(wallet.uaePass?.address ?? profile.address);
  const [employer, setEmployer] = useState(wallet.uaePass?.employer ?? identity.employer);
  const [answers, setAnswers] = useState<Partial<Record<Question, string>>>({});
  const [flipped, setFlipped] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const signIn = search.mode === "signin";
  const requested = search.step ?? "welcome";
  const needsProof = requested === "details" || requested in questions || requested === "ready";
  const incompleteQuestion = !answers.tax
    ? "tax"
    : !answers.funds
      ? "funds"
      : !answers.pep
        ? "pep"
        : null;
  const step =
    needsProof && !verified
      ? "welcome"
      : requested === "ready" && incompleteQuestion
        ? incompleteQuestion
        : requested;
  const open = (next: OnboardingStep) =>
    void navigate({
      to: "/app/onboarding",
      search: { step: next, ...(signIn ? { mode: "signin" } : {}) },
      viewTransition: false,
    });

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.closest(".fs-scroll")?.scrollTo(0, 0);
  }, [step]);

  useEffect(() => {
    if (!handoff) return;
    const timer = window.setTimeout(() => {
      setHandoff(false);
      void navigate({
        to: "/app/onboarding",
        search: { step: "request", ...(signIn ? { mode: "signin" } : {}) },
        viewTransition: false,
      });
    }, 500);
    return () => window.clearTimeout(timer);
  }, [handoff, navigate, signIn]);

  const goHome = () => {
    useAppStore.getState().setLocked(false);
    void navigate({
      to: wallet.expectedSalary && !wallet.approved ? "/app/payday/preview" : "/app/home",
      replace: true,
    });
  };
  const verify = () => {
    setBiometric(null);
    if (signIn) goHome();
    else {
      setVerified(true);
      open("details");
    }
  };
  const activate = () => {
    const app = useAppStore.getState();
    if (!verified || !answers.tax || !answers.funds || !answers.pep) return;
    app.updateWallet({
      uaePass: { verifiedDate: app.demoNow, address: address.trim(), employer: employer.trim() },
    });
    app.setPreferences({ faceId: true, passcodeConfigured: true });
    goHome();
  };
  const start = () => {
    setVerified(false);
    setAnswers({});
    setAddress(wallet.uaePass?.address ?? profile.address);
    setEmployer(wallet.uaePass?.employer ?? identity.employer);
    setHandoff(true);
  };

  let title = "";
  let body: ReactNode;

  if (step === "welcome") {
    title = signIn ? "Sign in" : "Your salary, planned in one tap.";
    body = (
      <>
        <p>{t("Made for the UAE.")}</p>
        <div className="uae-pass-actions">
          <UaePassButton signIn={signIn} onClick={start} />
          {!signIn && (
            <Button variant="secondary" onClick={() => open("email")}>
              {t("Sign up with email")}
            </Button>
          )}
          <Button
            variant="text"
            onClick={() => {
              useAppStore.getState().setLocked(true);
              void navigate({ to: "/app/home" });
            }}
          >
            {t(signIn ? "Use Face ID instead" : "I already have an account")}
          </Button>
        </div>
      </>
    );
  } else if (step === "request") {
    title = signIn
      ? "Trade Republic UAE wants to sign you in."
      : "Trade Republic UAE wants to verify your identity.";
    body = (
      <>
        {!signIn && (
          <ul className="uae-pass-data">
            {sharedDetails.map((field) => (
              <li key={field}>{t(field)}</li>
            ))}
          </ul>
        )}
        <div className="uae-pass-actions">
          <Button onClick={() => setBiometric("verify")}>{t("Approve")}</Button>
          <Button variant="secondary" onClick={() => open("declined")}>
            {t("Decline")}
          </Button>
        </div>
      </>
    );
  } else if (step === "declined") {
    title = "Identity check declined";
    body = (
      <>
        <p>{t("We need to verify your identity to open your account.")}</p>
        <Button onClick={start}>{t("Try again")}</Button>
        <Button
          variant="secondary"
          onClick={() =>
            void navigate({
              to: "/app/onboarding",
              search: { step: "email" },
              viewTransition: false,
            })
          }
        >
          {t("Use email instead")}
        </Button>
      </>
    );
  } else if (step === "email") {
    title = "Sign up with email";
    body = (
      <form
        className="fs-form"
        onSubmit={(event) => {
          event.preventDefault();
          open("email-next");
        }}
      >
        <label className="fs-field">
          {t("Email address for this prototype")}
          <input
            type="email"
            placeholder={identity.email}
            defaultValue={identity.email}
            required
            dir="ltr"
            autoComplete="off"
          />
        </label>
        <Button type="submit">{t("Continue")}</Button>
        <Button type="button" variant="text" onClick={() => open("welcome")}>
          {t("Back")}
        </Button>
      </form>
    );
  } else if (step === "email-next") {
    title = "Verify your identity";
    body = (
      <>
        <p>{t("Verify with UAE PASS or visit a branch kiosk to finish.")}</p>
        <UaePassButton signIn={signIn} onClick={start} />
        <Button variant="text" onClick={() => open("email")}>
          {t("Back")}
        </Button>
      </>
    );
  } else if (step === "details") {
    title = "Confirm your details";
    body = (
      <form
        className="fs-form uae-pass-details"
        onSubmit={(event) => {
          event.preventDefault();
          if (address.trim() && employer.trim()) open("tax");
        }}
      >
        <p className="uae-pass-verified" role="status">
          <CheckCircle aria-hidden="true" /> {t("Verified with UAE PASS")}
        </p>
        <section>
          <h2>{t("Identity")}</h2>
          <dl className="fs-block">
            <DetailLine label="Full name in English">
              <bdi lang="en" dir="ltr">
                {profile.name}
              </bdi>
            </DetailLine>
            <DetailLine label="Full name in Arabic">
              <bdi lang="ar" dir="rtl">
                {identity.nameArabic}
              </bdi>
            </DetailLine>
            <DetailLine label="Emirates ID number">
              <bdi dir="ltr">{maskEmiratesId(identity.emiratesId)}</bdi>
            </DetailLine>
            <DetailLine label="Nationality">{t(identity.nationality)}</DetailLine>
            <DetailLine label="Date of birth">
              {new Intl.DateTimeFormat(localeFor(language), {
                dateStyle: "long",
                timeZone: "UTC",
                calendar: "gregory",
                numberingSystem: "latn",
              }).format(new Date(identity.birthDate))}
            </DetailLine>
          </dl>
        </section>
        <section>
          <h2>{t("Contact")}</h2>
          <dl className="fs-block">
            <DetailLine label="Mobile number">
              <bdi dir="ltr">{identity.mobile}</bdi>
            </DetailLine>
            <DetailLine label="Email address">
              <bdi dir="ltr">{identity.email}</bdi>
            </DetailLine>
          </dl>
          <label className="fs-field">
            {t("Address")}
            <input
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              dir="auto"
              required
            />
          </label>
        </section>
        <section>
          <h2>{t("Work")}</h2>
          <label className="fs-field">
            {t("Employer")}
            <input
              value={employer}
              onChange={(event) => setEmployer(event.target.value)}
              dir="auto"
              autoComplete="off"
              required
            />
          </label>
        </section>
        <p className="fs-muted">{t("Use the supplied details")}</p>
        <Button type="submit" disabled={!address.trim() || !employer.trim()}>
          {t("Continue")}
        </Button>
      </form>
    );
  } else if (step in questions) {
    const question = step as Question;
    const { options, next } = questions[question];
    title = questions[question].title;
    body = (
      <>
        <fieldset className="uae-pass-answers">
          <legend className="sr-only">{t(title)}</legend>
          {options.map((option) => (
            <label key={option} className="uae-pass-answer">
              <input
                type="radio"
                name={question}
                value={option}
                checked={answers[question] === option}
                onChange={() => setAnswers({ ...answers, [question]: option })}
              />
              {t(option)}
            </label>
          ))}
        </fieldset>
        <Button disabled={!answers[question]} onClick={() => open(next)}>
          {t("Continue")}
        </Button>
        <Button
          variant="text"
          onClick={() =>
            open(question === "tax" ? "details" : question === "funds" ? "tax" : "funds")
          }
        >
          {t("Back")}
        </Button>
      </>
    );
  } else {
    title = "Your account is open.";
    body = (
      <>
        <p className="uae-pass-verified">
          <CheckCircle aria-hidden="true" /> {t("Verified with UAE PASS")}
        </p>
        <dl className="fs-block">
          <DetailLine label="IBAN">
            <bdi dir="ltr">{maskIban(profile.iban)}</bdi>
          </DetailLine>
        </dl>
        <CopyValue value={profile.iban} label="Copy IBAN" />
        <div className="uae-pass-card">
          <PaymentCard
            appearance={wallet.card.style ?? defaultCardStyle(story)}
            lastFour={profile.card}
            frozen={false}
            flipped={flipped}
            onFlip={() => setFlipped(!flipped)}
          />
        </div>
        <Button onClick={() => setBiometric("setup")}>{t("Set up Face ID")}</Button>
      </>
    );
  }

  return (
    <main className="fs-page uae-pass-onboarding" data-uae-onboarding data-step={step}>
      <header className="uae-pass-header">
        {step === "request" ? (
          <span lang="en" dir="ltr">
            <span className="uae-pass-official-mark" aria-hidden="true">
              <img src={continueEn} width={285} height={50} alt="" />
            </span>
            UAE PASS
          </span>
        ) : step === "welcome" ? (
          <div className="uae-pass-welcome-hero" aria-hidden="true">
            <img
              className="uae-pass-welcome-dusk"
              src={dusk}
              width={720}
              height={1560}
              fetchPriority="high"
              alt=""
            />
            <div className="uae-pass-welcome-fan" dir="ltr">
              {welcomeFinishes.map((finish) => (
                <span key={finish} className="fs-card-object" data-card-style={finish}>
                  <CardFront appearance={finish} />
                </span>
              ))}
            </div>
          </div>
        ) : (
          <img src="/logos/trade-republic.png" alt="Trade Republic" width={188} height={18} />
        )}
      </header>
      <section className="uae-pass-content" key={step}>
        <h1 className="fs-title" ref={heading} tabIndex={-1}>
          {t(title)}
        </h1>
        {body}
        <p className="fs-muted uae-pass-disclaimer">{t(disclaimer)}</p>
      </section>
      <Sheet
        title="Opening UAE PASS…"
        open={handoff}
        onOpenChange={setHandoff}
        restoreFocus={false}
      >
        <span className="sr-only" role="status">
          {t("Opening UAE PASS…")}
        </span>
      </Sheet>
      {biometric && (
        <FaceDialog
          title={biometric === "verify" ? "UAE PASS biometrics" : "Set up Face ID"}
          verificationGlyph={
            biometric === "verify" ? (
              <Fingerprint className="uae-pass-fingerprint" aria-hidden="true" size={88} />
            ) : null
          }
          onCancel={() => setBiometric(null)}
          onConfirm={biometric === "verify" ? verify : activate}
        />
      )}
    </main>
  );
}
