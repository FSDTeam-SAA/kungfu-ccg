// Motion tokens: the only place durations, easings and staggers are defined.
// Components import these; no magic numbers in components.

export const duration = {
  instant: 0.12,
  fast: 0.2,
  base: 0.32,
  slow: 0.5,
  count: 0.9,
} as const;

export const ease = {
  out: [0.22, 1, 0.36, 1],
  inOut: [0.65, 0, 0.35, 1],
} as const;

export const spring = {
  soft: { type: "spring", stiffness: 260, damping: 28 },
  snappy: { type: "spring", stiffness: 420, damping: 32 },
} as const;

export const stagger = {
  field: 0.04,
} as const;

/** Distance of the step slide in px (transform only). */
export const slideDistance = 28;

export const stepVariants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * slideDistance }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir * -slideDistance }),
};

/** Reduced motion: fades only. */
export const stepVariantsReduced = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
};
