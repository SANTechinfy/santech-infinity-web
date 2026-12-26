export const cx = (...classes) => classes.filter(Boolean).join(' ');

/** Convert #RRGGBB to rgba() with the given alpha. */
export function rgba(hex, alpha = 1) {
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
