import { useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Stepper, Switch, Sheet, Button } from "@/components/foundation/primitives";
import { DemoProvider, useDemo } from "@/context/demo-context";
import { demoSessionKey, freshDemoSettings } from "@/context/demo-state";

function StepperHarness() {
  const [value, setValue] = useState(200);
  return <Stepper label="Grow" value={value} min={100} max={500} step={50} onChange={setValue} />;
}
function SwitchHarness() {
  const [checked, setChecked] = useState(false);
  return <Switch aria-label="Reduce motion" checked={checked} onCheckedChange={setChecked} />;
}
function ContextHarness() {
  const { settings, updateSettings, resetDemo } = useDemo();
  return (
    <>
      <output aria-label="Text size">{settings.textSize}</output>
      <Button
        onClick={() =>
          updateSettings({
            textSize: 130,
            halal: "yes",
            reduceMotion: true,
            reduceTransparency: true,
            story: "farah",
            skippedMonth: true,
          })
        }
      >
        Change settings
      </Button>
      <Button onClick={resetDemo}>Reset demo</Button>
    </>
  );
}
afterEach(() => {
  sessionStorage.clear();
});
describe("Foundation control behavior", () => {
  it("steps Grow by AED 50 without exceeding AED 100–500", () => {
    render(<StepperHarness />);
    const input = screen.getByRole("spinbutton");
    fireEvent.click(screen.getByRole("button", { name: "Increase Grow" }));
    expect(input).toHaveValue(250);
    for (let index = 0; index < 8; index += 1)
      fireEvent.click(screen.getByRole("button", { name: "Increase Grow" }));
    expect(input).toHaveValue(500);
    for (let index = 0; index < 10; index += 1)
      fireEvent.click(screen.getByRole("button", { name: "Decrease Grow" }));
    expect(input).toHaveValue(100);
  });
  it("accepts a typed valid amount and rejects off-step amounts", () => {
    render(<StepperHarness />);
    const input = screen.getByRole("spinbutton");
    fireEvent.change(input, { target: { value: "350" } });
    fireEvent.blur(input);
    expect(input).toHaveValue(350);
    fireEvent.change(input, { target: { value: "351" } });
    fireEvent.blur(input);
    expect(input).toHaveAttribute("aria-invalid", "true");
    fireEvent.click(screen.getByRole("button", { name: "Increase Grow" }));
    expect(input).toHaveValue(400);
  });
  it("changes a controlled binary preference", () => {
    render(<SwitchHarness />);
    const control = screen.getByRole("switch");
    expect(control).toHaveAttribute("aria-checked", "false");
    fireEvent.click(control);
    expect(control).toHaveAttribute("aria-checked", "true");
  });
  it("opens a bottom sheet and closes on Escape", async () => {
    render(<Sheet title="Help" description="Prototype" trigger={<Button>Help</Button>} />);
    fireEvent.click(screen.getByRole("button", { name: "Help" }));
    const dialog = await screen.findByRole("dialog", undefined, { timeout: 5000 });
    expect(dialog).toBeInTheDocument();
    fireEvent.keyDown(dialog, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
  it("persists all changed preferences in sessionStorage and resets them", async () => {
    render(
      <DemoProvider>
        <ContextHarness />
      </DemoProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Change settings" }));
    await waitFor(() => {
      const saved: unknown = JSON.parse(sessionStorage.getItem(demoSessionKey) ?? "{}");
      expect(saved).toEqual({
        ...freshDemoSettings(),
        textSize: 130,
        halal: "yes",
        reduceMotion: true,
        reduceTransparency: true,
        story: "farah",
        skippedMonth: true,
      });
    });
    fireEvent.click(screen.getByRole("button", { name: "Reset demo" }));
    await waitFor(() =>
      expect(JSON.parse(sessionStorage.getItem(demoSessionKey) ?? "{}")).toEqual(
        freshDemoSettings(),
      ),
    );
  });
  it("restores preferences after mounting, without creating an approved plan", async () => {
    sessionStorage.setItem(
      demoSessionKey,
      JSON.stringify({ ...freshDemoSettings(), textSize: 115, halal: "yes" }),
    );
    render(
      <DemoProvider>
        <ContextHarness />
      </DemoProvider>,
    );
    await waitFor(() => expect(screen.getByLabelText("Text size")).toHaveTextContent("115"));
    expect(JSON.parse(sessionStorage.getItem(demoSessionKey) ?? "{}")["approvedPlan"]).toBeNull();
  });
});
