// @ts-nocheck
// Restored from the 24.11.2026 build (source was lost). Names recovered where possible.
import { forwardRef, useImperativeHandle } from 'react';
import { useAnimation, motion } from 'motion/react';

export function make(name, render) {
  let Icon = forwardRef(({ className, size = 28, ...props }, ref) => {
    let controls = useAnimation();
    return (
      useImperativeHandle(ref, () => ({
        startAnimation: () => controls.start('animate'),
        stopAnimation: () => controls.start('normal'),
      })),
      (
        <div className={className} {...props}>
          <svg
            fill="none"
            height={size}
            width={size}
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            style={{
              overflow: 'visible',
            }}
            xmlns="http://www.w3.org/2000/svg"
          >
            {render(controls)}
          </svg>
        </div>
      )
    );
  });
  return ((Icon.displayName = name), Icon);
}

export const InfoCircleIcon = make('InfoCircleIcon', () => (
  <>
    <circle cx="12" cy="12" r="10" />
    <path d="M12.005 11v6.55" />
    <circle cx="12" cy="7.56" r="1.11" fill="currentColor" stroke="none" />
  </>
));

export const AlertCircleIcon = make('AlertCircleIcon', () => (
  <>
    <circle cx="12" cy="12" r="10" />
    <path d="M11.995 13V6.44" />
    <circle cx="12" cy="16.44" r="1.11" fill="currentColor" stroke="none" />
  </>
));

export const BAR = {
  normal: {
    scaleY: 1,
  },
  animate: {
    scaleY: [1, 0.55, 1, 0.55, 1],
    transition: {
      duration: 0.7,
      ease: 'easeInOut',
    },
  },
};

export const PauseCircleIcon = make('PauseCircleIcon', (e) => (
  <>
    <circle cx="12" cy="12" r="10" />
    <motion.line
      animate={e}
      variants={BAR}
      x1="10"
      x2="10"
      y1="15"
      y2="9"
      style={{
        originY: '50%',
      }}
    />
    <motion.line
      animate={e}
      variants={{
        ...BAR,
        animate: {
          ...BAR.animate,
          transition: {
            duration: 0.7,
            ease: 'easeInOut',
            delay: 0.12,
          },
        },
      }}
      x1="14"
      x2="14"
      y1="15"
      y2="9"
      style={{
        originY: '50%',
      }}
    />
  </>
));

export const PEN = {
  normal: {
    rotate: 0,
    x: 0,
    y: 0,
  },
  animate: {
    rotate: [0, -6, 4, -2, 0],
    x: [0, -1, 1.5, 0],
    y: [0, 1.5, -1, 0],
    transition: {
      duration: 0.6,
      ease: 'easeInOut',
    },
  },
};

export const PencilIcon = make('PencilIcon', (e) => (
  <motion.g
    animate={e}
    variants={PEN}
    style={{
      originX: '20%',
      originY: '80%',
    }}
  >
    <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
    <path d="m15 5 4 4" />
  </motion.g>
));

export const WINDOW = {
  normal: {
    opacity: 1,
  },
  animate: (e) => ({
    opacity: [1, 0.15, 1],
    transition: {
      duration: 0.5,
      delay: e * 0.07,
    },
  }),
};

export const BuildingIcon = make('BuildingIcon', (e) => (
  <>
    <rect width="16" height="20" x="4" y="2" rx="2" ry="2" />
    <path d="M9 22v-4h6v4" />
    {[
      ['8', '6'],
      ['12', '6'],
      ['16', '6'],
      ['8', '10'],
      ['12', '10'],
      ['16', '10'],
      ['8', '14'],
      ['12', '14'],
      ['16', '14'],
    ].map(([t, y], r) => (
      <motion.path key={t + y} animate={e} custom={r} variants={WINDOW} d={`M${t} ${y}h.01`} />
    ))}
  </>
));

export const AlertCircleWiggleIcon = make('AlertCircleWiggleIcon', () => (
  <>
    <circle cx="12" cy="12" r="10" />
    <path d="M11.995 13V6.44" />
    <circle cx="12" cy="16.44" r="1.11" fill="currentColor" stroke="none" />
  </>
));

export const LID = {
  normal: {
    y: 0,
    rotate: 0,
  },
  animate: {
    y: [0, -2.2, -2.2, 0],
    rotate: [0, -14, -14, 0],
    transition: {
      duration: 0.6,
      times: [0, 0.3, 0.7, 1],
      ease: 'easeInOut',
    },
  },
};

export const BIN = {
  normal: {
    y: 0,
  },
  animate: {
    y: [0, 0.8, 0],
    transition: {
      duration: 0.6,
      ease: 'easeInOut',
    },
  },
};

export const TrashIcon = make('TrashIcon', (e) => (
  <>
    <motion.g
      animate={e}
      variants={LID}
      style={{
        originX: '15%',
        originY: '25%',
      }}
    >
      <path d="M3 6h18" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </motion.g>
    <motion.g animate={e} variants={BIN}>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </motion.g>
  </>
));

export const G = (dx) => `translate(0.5 0.5) scale(0.2805) translate(${dx} 0)`;

export const NUDGE = {
  normal: {
    x: 0,
  },
  animate: {
    x: [0, -9, 0, -5, 0],
    transition: {
      duration: 0.6,
      ease: 'easeInOut',
    },
  },
};

export const WizardStartIcon = make('WizardStartIcon', (e) => (
  <g transform={G(6.5)} strokeWidth={5.6}>
    <motion.g animate={e} variants={NUDGE}>
      <path d="M40.5 78L4 41.5L40.5 5" />
      <path d="M64.8 41.5H4" />
    </motion.g>
  </g>
));

export const LINE = {
  normal: {
    pathLength: 1,
    opacity: 1,
  },
  animate: (e) => ({
    pathLength: [0, 1],
    opacity: [0, 1],
    transition: {
      duration: 0.35,
      delay: e * 0.12,
      ease: 'easeOut',
    },
  }),
};

export const WizardFormIcon = make('WizardFormIcon', (e) => (
  <g transform={G(-98.8)} strokeWidth={5.6}>
    <path d="M160.3 4H119.2C114.7 4 111 7.7 111 12.2V69.8C111 74.3 114.7 78 119.2 78H160.3C164.9 78 168.6 74.3 168.6 69.8V12.2C168.6 7.7 164.9 4 160.3 4Z" />
    {['M123.3 24.6H156.2', 'M123.3 41H156.2', 'M123.3 57.4H143.9'].map((t, n) => (
      <motion.path key={t} d={t} animate={e} custom={n} variants={LINE} />
    ))}
  </g>
));

export const SPIN = {
  normal: {
    rotate: 0,
  },
  animate: {
    rotate: [0, 360],
    transition: {
      duration: 0.7,
      ease: [0.4, 0, 0.2, 1],
    },
  },
};
