import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { BatteryHigh } from "@phosphor-icons/react/dist/csr/BatteryHigh";
import { CellSignalFull } from "@phosphor-icons/react/dist/csr/CellSignalFull";
import { WifiHigh } from "@phosphor-icons/react/dist/csr/WifiHigh";
import { useNavigate } from "@tanstack/react-router";
import { Button, FaceGlyph, SegmentedControl, Sheet, Switch } from "@/components/ui/app-kit";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useAppStore } from "@/state/store";

type Authorization = "face" | "checked" | "code";

const deviceWidth = 405;
const deviceHeight = 864;
const panelWidth = 280;

function useDeviceScale() {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const update = () => {
      const { clientWidth, clientHeight } = document.documentElement;
      const reservedWidth = clientWidth >= 800 ? panelWidth : 0;
      setScale(
        Math.max(
          0.01,
          Math.min(
            1.3,
            (clientHeight - 48) / deviceHeight,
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

function useAuthentication(onConfirm: () => void, enabled: boolean) {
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
        if (step === "face") setStep("checked");
        else callback.current();
      },
      step === "face" ? 700 : 225,
    );
    return () => clearTimeout(timer);
  }, [enabled, step]);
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
  const submit = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 6);
    onCode(digits);
    if (digits.length === 6) onConfirm();
  };
  return (
    <div className="fs-fields">
      <label htmlFor="demo-passcode">Enter passcode</label>
      <input
        id="demo-passcode"
        className="fs-passcode"
        type="password"
        inputMode="numeric"
        autoComplete="off"
        maxLength={6}
        value={code}
        autoFocus
        onChange={(event) => submit(event.target.value)}
      />
      <div className="fs-keypad" aria-label="Passcode keypad">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].map((digit) => (
          <button key={digit} type="button" onClick={() => submit(code + digit)}>
            {digit}
          </button>
        ))}
        <button type="button" onClick={() => onCode(code.slice(0, -1))}>
          Delete
        </button>
      </div>
    </div>
  );
}
export function FaceDialog({
  onConfirm,
  onCancel,
}: {
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const auth = useAuthentication(onConfirm, true);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
    >
      <DialogContent className="fs-auth-dialog" aria-describedby={undefined}>
        <DialogTitle>Face ID</DialogTitle>
        {auth.step === "code" ? (
          <Passcode code={auth.code} onCode={auth.setCode} onConfirm={onConfirm} />
        ) : (
          <>
            <FaceGlyph done={auth.step === "checked"} />
            <span className="sr-only" role="status">
              {auth.step === "checked" ? "Face ID confirmed" : "Checking Face ID"}
            </span>
            <Button type="button" variant="text" onClick={auth.usePasscode}>
              Use passcode
            </Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function LockScreen() {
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
        <h1 id="face-heading">{auth.step === "code" ? "Passcode" : "Face ID"}</h1>
        {auth.step === "code" ? (
          <Passcode code={auth.code} onCode={auth.setCode} onConfirm={() => setLocked(false)} />
        ) : (
          <>
            <FaceGlyph done={auth.step === "checked"} />
            {resumeRequired && !requested && (
              <Button onClick={() => setRequested(true)}>Use Face ID</Button>
            )}
            <Button type="button" variant="text" onClick={auth.usePasscode}>
              Use passcode
            </Button>
          </>
        )}
      </section>
    </div>
  );
}
function DemoOptions({ onAction }: { onAction?: () => void }) {
  const story = useAppStore((state) => state.story);
  const reducedMotion = useAppStore((state) => state.reduceMotion);
  const reducedTransparency = useAppStore((state) => state.reduceTransparency);
  const setPreferences = useAppStore((state) => state.setPreferences);
  const navigate = useNavigate();
  const [notice, setNotice] = useState("");
  const action = (run: () => void) => {
    run();
    onAction?.();
  };
  const home = () => {
    void navigate({ to: "/app/home" });
  };
  return (
    <div className="fs-controls-fields">
      <SegmentedControl
        label="Persona"
        options={["Arjun", "Farah"] as const}
        value={story === "arjun" ? "Arjun" : "Farah"}
        onChange={(value) =>
          action(() => {
            useAppStore.getState().setStory(value === "Arjun" ? "arjun" : "farah");
            home();
          })
        }
      />
      <Button
        variant="secondary"
        onClick={() =>
          action(() => {
            useAppStore.getState().jumpToPayday();
            void navigate({ to: "/app/payday" });
          })
        }
      >
        Jump to payday
      </Button>
      <Button
        variant="secondary"
        onClick={() => {
          const arrived = useAppStore.getState().arrive();
          setNotice(arrived ? "Transfer arrived" : "No transfer in progress");
          if (arrived) onAction?.();
        }}
      >
        Simulate transfer arrival
      </Button>
      <label className="fs-control-switch">
        <span>Reduce motion</span>
        <Switch
          checked={reducedMotion}
          onCheckedChange={(reduceMotion) => setPreferences({ reduceMotion })}
        />
      </label>
      <label className="fs-control-switch">
        <span>Reduce transparency</span>
        <Switch
          checked={reducedTransparency}
          onCheckedChange={(reduceTransparency) => setPreferences({ reduceTransparency })}
        />
      </label>
      <Button
        variant="text"
        onClick={() =>
          action(() => {
            useAppStore.getState().reset();
            home();
          })
        }
      >
        Reset demo
      </Button>
      <span className="sr-only" role="status">
        {notice}
      </span>
    </div>
  );
}

export function DeviceFrame({
  children,
  navigation,
  notice,
}: {
  children: ReactNode;
  navigation?: ReactNode;
  notice?: ReactNode;
}) {
  const locked = useAppStore((state) => state.locked);
  const reduceMotion = useAppStore((state) => state.reduceMotion);
  const reduceTransparency = useAppStore((state) => state.reduceTransparency);
  const scale = useDeviceScale();
  const [ready, setReady] = useState(false);
  const [controls, setControls] = useState(false);
  useEffect(() => {
    if (useAppStore.persist)
      void Promise.resolve(useAppStore.persist.rehydrate()).finally(() => setReady(true));
    else setReady(true);
  }, []);
  useEffect(() => {
    document.documentElement.dataset["shellMotion"] = reduceMotion ? "reduced" : "full";
    document.documentElement.dataset["shellTransparency"] = reduceTransparency ? "reduced" : "full";
  }, [reduceMotion, reduceTransparency]);
  return (
    <div className="fs-stage" style={{ "--fs-device-scale": scale } as CSSProperties}>
      <a className="tr-skip" href="#app-content">
        Skip to content
      </a>
      <div className="fs-device-footprint">
        <div className="fs-device">
          <div className="fs-status-bar" aria-hidden="true">
            <span>9:41</span>
            <span className="fs-island" />
            <span className="fs-status-icons">
              <CellSignalFull size={14} weight="fill" />
              <WifiHigh size={14} />
              <BatteryHigh size={19} />
            </span>
          </div>
          <div className="fs-scroll" id="app-content" tabIndex={-1} inert={locked}>
            {children}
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
      </div>
      <aside className="fs-controls" aria-label="Prototype controls">
        <h2 className="fs-controls-title">Prototype controls</h2>
        <DemoOptions />
        <p>Prototype with demo data. Not an offer of financial services.</p>
      </aside>
      <Sheet
        title="Prototype controls"
        open={controls}
        onOpenChange={setControls}
        trigger={
          <button type="button" className="fs-demo-button">
            Demo
          </button>
        }
      >
        <DemoOptions onAction={() => setControls(false)} />
        <p className="fs-muted">Prototype with demo data. Not an offer of financial services.</p>
      </Sheet>
    </div>
  );
}
