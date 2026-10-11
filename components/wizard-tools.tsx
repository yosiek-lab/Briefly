"use client";
import { AnimatedIcon } from "./AnimatedIcon";

/* Top-left toolbar next to a wizard's close button: back to the start, fill/read as a form, reset.
   Each tool is optional; the form tool shows as pressed while the form view is on. */
export function WizardTools({ onStart, onForm, onReset, formOn = false, formLabel = "מילוי כטופס", wizardLabel = "חזרה לאשף" }: {
  onStart?: () => void; onForm?: () => void; onReset?: () => void; formOn?: boolean; formLabel?: string; wizardLabel?: string;
}) {
  const tool = (name: "wz-start" | "wz-form" | "wz-reset", label: string, onClick: () => void, pressed?: boolean) => (
    <button type="button" className={"wz-tool" + (pressed ? " is-on" : "")} aria-label={label} title={label} aria-pressed={pressed} onClick={e => { e.stopPropagation(); onClick(); }}>
      <AnimatedIcon name={name} size={18} />
    </button>
  );
  return (
    <div className="wz-tools" dir="ltr">
      {onStart && tool("wz-start", "חזרה להתחלה", onStart)}
      {onForm && tool("wz-form", formOn ? wizardLabel : formLabel, onForm, formOn)}
      {onReset && tool("wz-reset", "איפוס", onReset)}
    </div>
  );
}
