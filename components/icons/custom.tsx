"use client";

import type { Variants } from "motion/react";
import { motion, useAnimation } from "motion/react";
import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef, useImperativeHandle } from "react";

/* Briefly-made animated icons in the lucide-animated style, for glyphs the library doesn't ship.
   Same contract: forwardRef handle {startAnimation, stopAnimation}, `size` prop. */

type Handle = { startAnimation: () => void; stopAnimation: () => void };
type Props = HTMLAttributes<HTMLDivElement> & { size?: number };

function make(name: string, render: (controls: ReturnType<typeof useAnimation>) => ReactNode) {
  const Icon = forwardRef<Handle, Props>(({ className, size = 28, ...props }, ref) => {
    const controls = useAnimation();
    useImperativeHandle(ref, () => ({
      startAnimation: () => controls.start("animate"),
      stopAnimation: () => controls.start("normal"),
    }));
    return (
      <div className={className} {...props}>
        <svg fill="none" height={size} width={size} viewBox="0 0 24 24" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" style={{ overflow: "visible" }} xmlns="http://www.w3.org/2000/svg">
          {render(controls)}
        </svg>
      </div>
    );
  });
  Icon.displayName = name;
  return Icon;
}

const SWING: Variants = { normal: { rotate: 0 }, animate: { rotate: [0, -10, 10, -10, 0], transition: { duration: 0.5, ease: "easeInOut" } } };
const POP: Variants = { normal: { scale: 1, y: 0 }, animate: { scale: [1, 1.18, 1], y: [0, -1, 0], transition: { duration: 0.45, ease: "easeInOut" } } };

export const InfoCircleIcon = make("InfoCircleIcon", c => (
  <>
    <circle cx="12" cy="12" r="10" />
    <motion.g animate={c} variants={SWING} style={{ originX: "50%", originY: "50%" }}>
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </motion.g>
  </>
));

export const AlertCircleIcon = make("AlertCircleIcon", c => (
  <>
    <circle cx="12" cy="12" r="10" />
    <motion.g animate={c} variants={POP} style={{ originX: "50%", originY: "50%" }}>
      <path d="M12 8v4" />
      <path d="M12 16h.01" />
    </motion.g>
  </>
));

const BAR: Variants = { normal: { scaleY: 1 }, animate: { scaleY: [1, 0.55, 1, 0.55, 1], transition: { duration: 0.7, ease: "easeInOut" } } };
export const PauseCircleIcon = make("PauseCircleIcon", c => (
  <>
    <circle cx="12" cy="12" r="10" />
    <motion.line animate={c} variants={BAR} x1="10" x2="10" y1="15" y2="9" style={{ originY: "50%" }} />
    <motion.line animate={c} variants={{ ...BAR, animate: { ...(BAR.animate as object), transition: { duration: 0.7, ease: "easeInOut", delay: 0.12 } } }} x1="14" x2="14" y1="15" y2="9" style={{ originY: "50%" }} />
  </>
));

const PEN: Variants = { normal: { rotate: 0, x: 0, y: 0 }, animate: { rotate: [0, -6, 4, -2, 0], x: [0, -1, 1.5, 0], y: [0, 1.5, -1, 0], transition: { duration: 0.6, ease: "easeInOut" } } };
export const PencilIcon = make("PencilIcon", c => (
  <motion.g animate={c} variants={PEN} style={{ originX: "20%", originY: "80%" }}>
    <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
    <path d="m15 5 4 4" />
  </motion.g>
));

const WINDOW: Variants = { normal: { opacity: 1 }, animate: (i: number) => ({ opacity: [1, 0.15, 1], transition: { duration: 0.5, delay: i * 0.07 } }) };
export const BuildingIcon = make("BuildingIcon", c => (
  <>
    <rect width="16" height="20" x="4" y="2" rx="2" ry="2" />
    <path d="M9 22v-4h6v4" />
    {[["8", "6"], ["12", "6"], ["16", "6"], ["8", "10"], ["12", "10"], ["16", "10"], ["8", "14"], ["12", "14"], ["16", "14"]].map(([x, y], i) => (
      <motion.path key={x + y} animate={c} custom={i} variants={WINDOW} d={`M${x} ${y}h.01`} />
    ))}
  </>
));

// Rail heading "updates": the badge-alert motion (whole icon wiggles and swells) on a plain circle.
const WIGGLE: Variants = { normal: { scale: 1, rotate: 0 }, animate: { scale: [1, 1.1, 1.1, 1.1, 1], rotate: [0, -3, 3, -2, 2, 0], transition: { duration: 0.5, times: [0, 0.2, 0.4, 0.6, 1], ease: "easeInOut" } } };
export const AlertCircleWiggleIcon = make("AlertCircleWiggleIcon", c => (
  <motion.g animate={c} variants={WIGGLE} style={{ originX: "50%", originY: "50%" }}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 8v4" />
    <path d="M12 16h.01" />
  </motion.g>
));

// Draft rows: delete. The lucide trash, its lid lifts and tips open while the bin settles back.
const LID: Variants = { normal: { y: 0, rotate: 0 }, animate: { y: [0, -2.2, -2.2, 0], rotate: [0, -14, -14, 0], transition: { duration: 0.6, times: [0, 0.3, 0.7, 1], ease: "easeInOut" } } };
const BIN: Variants = { normal: { y: 0 }, animate: { y: [0, 0.8, 0], transition: { duration: 0.6, ease: "easeInOut" } } };
export const TrashIcon = make("TrashIcon", c => (
  <>
    <motion.g animate={c} variants={LID} style={{ originX: "15%", originY: "25%" }}>
      <path d="M3 6h18" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </motion.g>
    <motion.g animate={c} variants={BIN}>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </motion.g>
  </>
));

// Wizard toolbar (Yosi's glyphs, drawn on an 82-unit grid and scaled into the 24 box).
const G = (dx: number) => `translate(0.5 0.5) scale(0.2805) translate(${dx} 0)`;
const NUDGE: Variants = { normal: { x: 0 }, animate: { x: [0, -9, 0, -5, 0], transition: { duration: 0.6, ease: "easeInOut" } } };
export const WizardStartIcon = make("WizardStartIcon", c => (
  <g transform={G(6.5)} strokeWidth={5.6}>
    <motion.g animate={c} variants={NUDGE}>
      <path d="M40.5 78L4 41.5L40.5 5" />
      <path d="M64.8 41.5H4" />
    </motion.g>
  </g>
));
const LINE: Variants = { normal: { pathLength: 1, opacity: 1 }, animate: (i: number) => ({ pathLength: [0, 1], opacity: [0, 1], transition: { duration: 0.35, delay: i * 0.12, ease: "easeOut" } }) };
export const WizardFormIcon = make("WizardFormIcon", c => (
  <g transform={G(-98.8)} strokeWidth={5.6}>
    <path d="M160.3 4H119.2C114.7 4 111 7.7 111 12.2V69.8C111 74.3 114.7 78 119.2 78H160.3C164.9 78 168.6 74.3 168.6 69.8V12.2C168.6 7.7 164.9 4 160.3 4Z" />
    {["M123.3 24.6H156.2", "M123.3 41H156.2", "M123.3 57.4H143.9"].map((d, i) => <motion.path key={d} d={d} animate={c} custom={i} variants={LINE} />)}
  </g>
));
const SPIN: Variants = { normal: { rotate: 0 }, animate: { rotate: [0, 360], transition: { duration: 0.7, ease: [0.4, 0, 0.2, 1] } } };
export const WizardResetIcon = make("WizardResetIcon", c => (
  <g transform={G(-214.5)} strokeWidth={5.6}>
    <motion.g animate={c} variants={SPIN} style={{ originX: "50%", originY: "50%", transformBox: "fill-box" }}>
      <path d="M291.9 39.7C291.9 40.3 291.9 40.9 291.9 41.5C291.9 61.7 275.6 78 255.5 78C235.3 78 219 61.7 219 41.5C219 21.4 235.3 5.1 255.5 5.1C268.9 5.1 280.6 12.3 287 23.1" />
      <path d="M287.5 4V23.1C287.5 23.2 287.3 23.4 287.2 23.4H268.1" />
    </motion.g>
  </g>
));
