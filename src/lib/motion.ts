export const motionTokens = {
  ease: {
    out: [0.22, 1, 0.36, 1] as const,
    inOut: [0.76, 0, 0.24, 1] as const,
    quick: [0.33, 1, 0.68, 1] as const,
  },
  duration: {
    fast: 0.35,
    base: 0.7,
    slow: 1.1,
  },
  stagger: {
    line: 0.1,
    card: 0.1,
  },
  spring: {
    magnetic: { stiffness: 220, damping: 18, mass: 0.4 },
    follow: { stiffness: 300, damping: 30 },
  },
};
