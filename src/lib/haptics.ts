const durations = { tick: 5, select: 7, confirm: 12, error: 12 } as const;
export type HapticType = keyof typeof durations;

export function haptic(type: HapticType) {
  if (typeof navigator === "undefined" || typeof document === "undefined") return;
  const agent = navigator.userAgent;
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  try {
    if (/Android/i.test(agent)) {
      navigator.vibrate?.(durations[type]);
      return;
    }
    const ios =
      /iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1);
    if (!ios || !/Safari/.test(agent) || /CriOS|FxiOS|EdgiOS/.test(agent) || !document.body) return;
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.setAttribute("switch", "");
    input.tabIndex = -1;
    label.setAttribute("aria-hidden", "true");
    label.style.cssText = "position:fixed;inset:0 auto auto -100px;opacity:0;pointer-events:none";
    label.append(input);
    document.body.append(label);
    try {
      label.click();
    } finally {
      label.remove();
    }
  } catch {
    // Platform haptics are optional, including when a browser rejects vibration.
  }
}
