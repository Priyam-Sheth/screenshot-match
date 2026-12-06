import { useEffect, useId, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Check } from "@phosphor-icons/react/dist/csr/Check";
import { UserFocus as ScanFace } from "@phosphor-icons/react/dist/csr/UserFocus";
import { Button, LiveRegion } from "@/components/foundation/primitives";
import { useDemo } from "@/context/demo-context";

type Method = "face_id" | "passcode";

function FaceIdScan({ onDone }: { onDone: () => void }) {
  const { settings } = useDemo();
  const still = Boolean(useReducedMotion()) || settings.reduceMotion;
  useEffect(() => {
    if (still) {
      onDone();
      return;
    }
    const timer = setTimeout(onDone, 700);
    return () => clearTimeout(timer);
  }, [onDone, still]);
  return (
    <div className="tr-faceid" role="status">
      <ScanFace className="tr-icon tr-faceid-icon" aria-hidden="true" />
      <span>Face ID</span>
    </div>
  );
}

export function Confirmation({
  onConfirm,
  onCancel,
  success,
}: {
  onConfirm: (method: Method) => void;
  onCancel: () => void;
  success: string;
}) {
  const [step, setStep] = useState<"choose" | "scan" | "passcode" | "done">("choose");
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const id = useId();
  const confirm = (method: Method) => {
    setStep("done");
    onConfirm(method);
  };
  return (
    <>
      <LiveRegion>{step === "done" ? success : null}</LiveRegion>
      {step === "done" ? (
        <p className="tr-status tr-approved">
          <Check className="tr-icon" aria-hidden="true" /> {success}
        </p>
      ) : step === "scan" ? (
        <>
          <FaceIdScan onDone={() => confirm("face_id")} />
          <Button variant="secondary" onClick={() => setStep("passcode")}>
            Use passcode instead
          </Button>
        </>
      ) : step === "passcode" ? (
        <form
          className="tr-stack"
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            if (/^\d{6}$/.test(code)) confirm("passcode");
            else setCodeError("Enter all 6 digits of your passcode.");
          }}
        >
          <div className="tr-field">
            <label htmlFor={id}>Passcode</label>
            <input
              id={id}
              className="tr-number tr-passcode"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              autoFocus
              aria-invalid={Boolean(codeError)}
              aria-describedby={codeError ? `${id}-error` : undefined}
              onChange={(event) => {
                setCode(event.target.value.replace(/\D/g, "").slice(0, 6));
                setCodeError("");
              }}
            />
            {codeError && (
              <p id={`${id}-error`} className="tr-error" role="alert">
                {codeError}
              </p>
            )}
          </div>
          <Button type="submit">Confirm with passcode</Button>
        </form>
      ) : (
        <>
          <Button onClick={() => setStep("scan")}>
            <ScanFace aria-hidden="true" /> Confirm with Face ID
          </Button>
          <Button variant="secondary" onClick={() => setStep("passcode")}>
            Use passcode instead
          </Button>
        </>
      )}
      {step !== "done" && (
        <Button variant="text" onClick={onCancel}>
          Cancel
        </Button>
      )}
    </>
  );
}
