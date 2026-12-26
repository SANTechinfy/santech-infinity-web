import { useId } from 'react';
import { cx } from '../lib/utils.js';

// Geometry copied verbatim from the finalized master: santech_infinity_final_symbol.svg
const LOOPS = [
  'M 188.99 60.48 A 74.00 74.00 0 1 0 186.78 161.87 L 216.00 114.50 L 167.22 152.57 A 54.00 54.00 0 1 1 174.13 73.87 Z',
  'M 211.01 159.52 A 74.00 74.00 0 1 0 213.22 58.13 L 184.00 105.50 L 232.78 67.43 A 54.00 54.00 0 1 1 225.87 146.13 Z',
];
const BLADES = [
  'M 271.00 101.00 L 211.00 101.00 L 205.00 107.50 L 216.00 114.50 L 186.78 161.87 Z',
  'M 129.00 119.00 L 189.00 119.00 L 195.00 112.50 L 184.00 105.50 L 213.22 58.13 Z',
];

/**
 * SANTech Infinity S-Infinity symbol.
 * Obsidian Navy loops on light surfaces; Pure White loops on dark surfaces.
 */
export function LogoMark({ onDark = false, className = '', title }) {
  const gid = `stg${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg
      viewBox="58 34 284 152"
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <defs>
        <linearGradient id={gid} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0D9488" />
          <stop offset="60%" stopColor="#14B8A6" />
          <stop offset="100%" stopColor={onDark ? '#5EEAD4' : '#2DD4BF'} />
        </linearGradient>
      </defs>
      {LOOPS.map((d) => (
        <path key={d} d={d} fill={onDark ? '#FFFFFF' : '#070B14'} />
      ))}
      {BLADES.map((d) => (
        <path key={d} d={d} fill={`url(#${gid})`} />
      ))}
    </svg>
  );
}

/** Horizontal lockup: symbol + "SANTech Infinity" wordmark in Montserrat Bold. */
export function LogoLockup({ onDark = false, className = '', markClassName = 'h-7 w-auto' }) {
  return (
    <span className={cx('inline-flex items-center gap-2.5', className)}>
      <LogoMark onDark={onDark} className={markClassName} />
      <span
        className={cx(
          'whitespace-nowrap font-display text-[19px] font-bold tracking-[-0.02em] transition-colors',
          onDark ? 'text-white' : 'text-navy',
        )}
      >
        SANTech Infinity
      </span>
    </span>
  );
}
