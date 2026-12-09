import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import { BatteryHigh } from "@phosphor-icons/react/dist/csr/BatteryHigh";
import { CaretLeft } from "@phosphor-icons/react/dist/csr/CaretLeft";
import { CellSignalFull } from "@phosphor-icons/react/dist/csr/CellSignalFull";
import { WifiHigh } from "@phosphor-icons/react/dist/csr/WifiHigh";
import { useNavigate } from "@tanstack/react-router";
import { Button, FaceGlyph } from "@/components/ui/app-kit";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAppStore } from "@/state/store";
import { haptic } from "@/lib/haptics";
import { loadArabic } from "@/i18n/arabic-resources";
import { StageGuide } from "./stage-guide";
import {
  CopyContext,
  english,
  LanguageContext,
  useCopy,
  useLanguage,
  type Translate,
} from "@/i18n/language";

type Authorization = "face" | "checked" | "code";

const deviceWidth = 405;
const deviceHeight = 864;
const panelWidth = 280;
const panelQuery = "(min-width: 800px)";
const DemoOptions = lazy(() => import("./demo-options"));
const panelVisible = () => window.matchMedia(panelQuery).matches;
const noPanelOnServer = () => false;

function subscribeToPanel(callback: () => void) {
  const query = window.matchMedia(panelQuery);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function useDeviceScale() {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    if (globalThis.CSS?.supports("opacity", "calc(1px / 1px)")) return;
    const update = () => {
      const { clientWidth, clientHeight } = document.documentElement;
      if (clientWidth < 500) return;
      const reservedWidth = clientWidth >= 800 ? panelWidth : 0;
      setScale(
        Math.max(
          0.01,
          Math.min(
            1.3,
            (clientHeight * 0.92) / deviceHeight,
            (clientWidth - reservedWidth - 96) / deviceWidth,
          ),
        ),
      );
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return scale;
}

function useAuthentication(onConfirm: () => void, enabled: boolean, confirmedDelay = 225) {
  const faceId = useAppStore((state) => state.faceId);
  const [step, setStep] = useState<Authorization>(faceId ? "face" : "code");
  const [code, setCode] = useState("");
  const callback = useRef(onConfirm);
  useEffect(() => {
    callback.current = onConfirm;
  }, [onConfirm]);
  useEffect(() => {
    if (!enabled || step === "code") return;
    const timer = setTimeout(
      () => {
        if (step === "face") {
          haptic("confirm");
          setStep("checked");
        } else callback.current();
      },
      step === "face" ? 700 : confirmedDelay,
    );
    return () => clearTimeout(timer);
  }, [enabled, step, confirmedDelay]);
  return { step, code, setCode, usePasscode: () => setStep("code") };
}
function Passcode({
  code,
  onCode,
  onConfirm,
}: {
  code: string;
  onCode: (code: string) => void;
  onConfirm: () => void;
}) {
  const t = useCopy();
  const submit = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 6);
    onCode(digits);
    if (digits.length === 6) onConfirm();
  };
  return (
    <div className="fs-fields">
      <label htmlFor="demo-passcode">{t("Enter passcode")}</label>
      <input
        id="demo-passcode"
        dir="ltr"
        className="fs-passcode"
        type="password"
        inputMode="numeric"
        autoComplete="off"
        maxLength={6}
        value={code}
        autoFocus
        onChange={(event) => submit(event.target.value)}
      />
      <div className="fs-keypad" dir="ltr" aria-label={t("Passcode keypad")}>
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].map((digit) => (
          <button
            key={digit}
            type="button"
            onClick={() => {
              haptic("tick");
              submit(code + digit);
            }}
          >
            {digit}
          </button>
        ))}
        <button type="button" onClick={() => onCode(code.slice(0, -1))}>
          {t("Delete")}
        </button>
      </div>
    </div>
  );
}
export function FaceDialog({
  title = "Face ID",
  verificationGlyph,
  onConfirm,
  onCancel,
}: {
  title?: string;
  verificationGlyph?: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const t = useCopy();
  const language = useLanguage();
  const auth = useAuthentication(onConfirm, true, verificationGlyph ? 500 : 225);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
    >
      <DialogContent
        className="fs-auth-dialog"
        data-identity-verification={verificationGlyph ? "" : undefined}
        lang={language}
        dir={language === "ar" ? "rtl" : "ltr"}
        aria-describedby={undefined}
      >
        <DialogTitle>{t(title)}</DialogTitle>
        {auth.step === "code" ? (
          <Passcode code={auth.code} onCode={auth.setCode} onConfirm={onConfirm} />
        ) : (
          <>
            {verificationGlyph && auth.step === "face" ? (
              verificationGlyph
            ) : (
              <FaceGlyph done={auth.step === "checked"} />
            )}
            <span className={verificationGlyph ? undefined : "sr-only"} role="status">
              {t(
                auth.step === "checked"
                  ? verificationGlyph
                    ? "Verified"
                    : "Face ID confirmed"
                  : verificationGlyph
                    ? "Checking identity"
                    : "Checking Face ID",
              )}
            </span>
            <Button type="button" variant="text" onClick={auth.usePasscode}>
              {t("Use passcode")}
            </Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function LockScreen() {
  const t = useCopy();
  const navigate = useNavigate();
  const setLocked = useAppStore((state) => state.setLocked);
  const resumeRequired = useAppStore((state) => state.resumeRequired);
  const [requested, setRequested] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const auth = useAuthentication(() => setLocked(false), !resumeRequired || requested);
  useEffect(() => {
    panel.current?.focus();
  }, []);
  return (
    <div className="fs-phone-lock">
      <section
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="face-heading"
        className="fs-auth-panel"
      >
        <h1 id="face-heading">{t(auth.step === "code" ? "Passcode" : "Face ID")}</h1>
        {auth.step === "code" ? (
          <Passcode code={auth.code} onCode={auth.setCode} onConfirm={() => setLocked(false)} />
        ) : (
          <>
            <FaceGlyph done={auth.step === "checked"} />
            {resumeRequired && !requested && (
              <Button onClick={() => setRequested(true)}>{t("Use Face ID")}</Button>
            )}
            <Button type="button" variant="text" onClick={auth.usePasscode}>
              {t("Use passcode")}
            </Button>
          </>
        )}
        {(!requested || auth.step === "code") && (
          <Button
            type="button"
            variant="text"
            onClick={() => void navigate({ to: "/app/onboarding", search: { mode: "signin" } })}
          >
            {t("Sign in with UAE PASS")}
          </Button>
        )}
      </section>
    </div>
  );
}
export function DeviceFrame({
  children,
  navigation,
  notice,
  path,
  onBack,
  onRefresh,
}: {
  children: ReactNode;
  navigation?: ReactNode;
  notice?: ReactNode;
  path?: string;
  onBack?: () => void;
  onRefresh?: () => Promise<unknown>;
}) {
  const selectedLanguage = useAppStore((state) => state.language);
  const [arabic, setArabic] = useState<Translate | null>(null);
  const language = selectedLanguage === "ar" && arabic ? "ar" : "en";
  const t = language === "ar" && arabic ? arabic : english;
  const rtl = language === "ar";
  const lockPending = useAppStore((state) => state.locked);
  const locked = lockPending && path !== "/app" && !path?.startsWith("/app/onboarding");
  const reduceMotion = useAppStore((state) => state.reduceMotion);
  const reduceTransparency = useAppStore((state) => state.reduceTransparency);
  const scale = useDeviceScale();
  const [ready, setReady] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const previousLanguage = useRef<"en" | "ar" | undefined>(undefined);
  const [controls, setControls] = useState(false);
  const desktopControls = useSyncExternalStore(subscribeToPanel, panelVisible, noPanelOnServer);
  const edgeStart = useRef<number | null>(null);
  const edgeSwiped = useRef(false);
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const touch = useRef<{
    x: number;
    y: number;
    edge: boolean;
    refresh: boolean;
    passed: boolean;
  } | null>(null);
  useEffect(() => {
    if (useAppStore.persist)
      void Promise.resolve(useAppStore.persist.rehydrate()).finally(() => setReady(true));
    else setReady(true);
  }, []);
  useEffect(() => {
    if (selectedLanguage !== "ar" || arabic) return;
    void loadArabic()
      .then((copy) => setArabic(() => copy))
      .catch(() => {
        useAppStore.getState().setPreferences({ language: "en" });
      });
  }, [selectedLanguage, arabic]);
  useEffect(() => {
    if (!ready || selectedLanguage !== language) return;
    const restoredArabic = document.documentElement.hasAttribute("data-app-arabic-startup");
    document.documentElement.removeAttribute("data-app-arabic-startup");
    if (stage.current && previousLanguage.current && previousLanguage.current !== language)
      stage.current.dataset["languageChange"] = language;
    previousLanguage.current = language;
    if (restoredArabic && !locked && document.activeElement === document.body) {
      const frame = requestAnimationFrame(() => {
        if (document.activeElement === document.body && !document.querySelector('[role="dialog"]'))
          stage.current
            ?.querySelector<HTMLElement>("#app-content main h1")
            ?.focus({ preventScroll: true });
      });
      return () => cancelAnimationFrame(frame);
    }
    return undefined;
  }, [ready, selectedLanguage, language, locked]);
  useEffect(() => {
    document.documentElement.dataset["shellMotion"] = reduceMotion ? "reduced" : "full";
    document.documentElement.dataset["shellTransparency"] = reduceTransparency ? "reduced" : "full";
  }, [reduceMotion, reduceTransparency]);
  useEffect(() => {
    if (desktopControls) setControls(false);
  }, [desktopControls]);
  return (
    <LanguageContext.Provider value={language}>
      <CopyContext.Provider value={t}>
        <div
          className="fs-stage"
          ref={stage}
          lang={language}
          dir={rtl ? "rtl" : "ltr"}
          style={{ "--fs-device-scale-fallback": scale } as CSSProperties}
        >
          <a className="tr-skip" href="#app-content">
            {t("Skip to content")}
          </a>
          <StageGuide path={path} />
          <div className="fs-device-footprint">
            <div className="fs-device">
              <div className="fs-status-bar" dir="ltr" aria-hidden="true">
                <span>9:41</span>
                <span className="fs-island" />
                <span className="fs-status-icons">
                  <CellSignalFull size={14} weight="fill" />
                  <WifiHigh size={14} />
                  <BatteryHigh size={19} />
                </span>
              </div>
              <div
                className="fs-scroll"
                id="app-content"
                tabIndex={-1}
                inert={locked}
                onTouchStart={(event) => {
                  const point = event.touches[0];
                  if (!point || event.touches.length !== 1 || refreshing) return;
                  const box = event.currentTarget.getBoundingClientRect();
                  const edge =
                    (rtl ? box.right - point.clientX : point.clientX - box.left) <= 24 &&
                    Boolean(event.currentTarget.querySelector('.fs-nav a[data-action="Back"]'));
                  const refresh =
                    (path === "/app/home" || path === "/app/invest") &&
                    !event.currentTarget.scrollTop;
                  touch.current = {
                    x: point.clientX,
                    y: point.clientY,
                    edge,
                    refresh,
                    passed: false,
                  };
                }}
                onTouchMove={(event) => {
                  const point = event.touches[0];
                  const origin = touch.current;
                  if (!origin || !point || origin.edge || !origin.refresh) return;
                  const dy = point.clientY - origin.y;
                  if (dy < 0 || dy < Math.abs(point.clientX - origin.x)) return;
                  if (dy >= 92 && !origin.passed) haptic("tick");
                  origin.passed = dy >= 92;
                  setPull(Math.min(60, dy * 0.46));
                }}
                onTouchEnd={(event) => {
                  const origin = touch.current;
                  const point = event.changedTouches[0];
                  touch.current = null;
                  setPull(0);
                  if (!origin || !point) return;
                  if (
                    origin.edge &&
                    (rtl ? origin.x - point.clientX : point.clientX - origin.x) > 76 &&
                    Math.abs(point.clientY - origin.y) < 70
                  ) {
                    onBack?.();
                  } else if (origin.refresh && origin.passed && onRefresh) {
                    setRefreshing(true);
                    void onRefresh().finally(() => setRefreshing(false));
                  }
                }}
                onTouchCancel={() => {
                  touch.current = null;
                  setPull(0);
                }}
              >
                {(pull > 0 || refreshing) && (
                  <div className="fs-pull-status" role="status">
                    {t(
                      refreshing
                        ? "Refreshing"
                        : pull >= 42
                          ? "Release to refresh"
                          : "Pull to refresh",
                    )}
                  </div>
                )}
                <div
                  className="fs-route-stack"
                  style={
                    {
                      "--fs-pull": `${reduceMotion ? 0 : refreshing ? 44 : pull}px`,
                    } as CSSProperties
                  }
                >
                  {children}
                </div>
              </div>
              {navigation && (
                <div className="fs-nav-slot" inert={locked}>
                  {navigation}
                </div>
              )}
              <div className="fs-home-indicator" aria-hidden="true" />
              {notice}
              {locked &&
                (ready ? <LockScreen /> : <div className="fs-phone-lock" aria-hidden="true" />)}
            </div>
            <div id="app-drawer-layer" className="fs-drawer-host" />
          </div>
          {desktopControls && (
            <Suspense fallback={null}>
              <aside className="fs-controls" aria-label={t("Presenter controls")}>
                <h2 className="fs-controls-title">{t("Presenter controls")}</h2>
                <DemoOptions />
                <p>{t("Prototype with illustrative data. Not an offer of financial services.")}</p>
              </aside>
            </Suspense>
          )}
          <Dialog open={controls} onOpenChange={setControls}>
            <DialogTrigger asChild>
              <button
                type="button"
                className="fs-presenter-handle"
                aria-label={t("Presenter controls")}
                onClick={(event) => {
                  if (edgeSwiped.current && event.detail > 0) event.preventDefault();
                  edgeSwiped.current = false;
                }}
                onPointerDown={(event) => {
                  edgeSwiped.current = false;
                  if (event.pointerType !== "touch") return;
                  edgeStart.current = event.clientX;
                  event.currentTarget.setPointerCapture(event.pointerId);
                }}
                onPointerUp={(event) => {
                  if (edgeStart.current !== null && edgeStart.current - event.clientX > 18) {
                    edgeSwiped.current = true;
                    setControls(true);
                  }
                  edgeStart.current = null;
                }}
                onPointerCancel={() => {
                  edgeStart.current = null;
                }}
              >
                <span aria-hidden="true">
                  <CaretLeft weight="bold" size={9} />
                </span>
              </button>
            </DialogTrigger>
            <DialogContent
              variant="side"
              className="fs-presenter-sheet"
              lang={language}
              dir={rtl ? "rtl" : "ltr"}
              aria-describedby={undefined}
            >
              <DialogTitle>{t("Presenter controls")}</DialogTitle>
              <Suspense fallback={null}>
                <DemoOptions onAction={() => setControls(false)} />
              </Suspense>
              <p>{t("Prototype with illustrative data. Not an offer of financial services.")}</p>
            </DialogContent>
          </Dialog>
        </div>
      </CopyContext.Provider>
    </LanguageContext.Provider>
  );
}
