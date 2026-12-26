import { useLayoutEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import Link from './Link.jsx';
import { LogoMark } from './Logo.jsx';
import { PILLARS, SITE } from '../data/site.js';
import { cx } from '../lib/utils.js';

// Orbit geometry in a 520 × 480 design box (positions are converted to % so it scales).
const BOX = { w: 520, h: 480 };
const CENTER = { x: 454, y: 240 };
const R = 400;
const NODE_ANGLES = [-30, -10, 10, 30];
const nodePos = (deg) => {
  const t = (deg * Math.PI) / 180;
  return { x: CENTER.x - R * Math.cos(t), y: CENTER.y + R * Math.sin(t) };
};
const arcPath = (r, deg) => {
  const t = (deg * Math.PI) / 180;
  const x = CENTER.x - r * Math.cos(t);
  const y1 = CENTER.y - r * Math.sin(t);
  const y2 = CENTER.y + r * Math.sin(t);
  return `M ${x.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 0 ${x.toFixed(1)} ${y2.toFixed(1)}`;
};

export default function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-navy pb-28 pt-32 text-white sm:pt-36 lg:pb-40 lg:pt-40">
      <HeroBackdrop />

      <div className="container-site relative grid items-center gap-14 lg:grid-cols-[55fr_45fr] lg:gap-8">
        <div className="motion-safe:animate-fade-up">
          <p className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-medium text-slate-200">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-growth-400 motion-safe:animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-growth-400" />
            </span>
            One group · Seven growth engines
          </p>

          <h1 id="hero-title" className="mt-7 text-5xl font-bold leading-[1.02] tracking-[-0.035em] text-white sm:text-6xl xl:text-7xl">
            SANTech Infinity
          </h1>
          <p className="mt-5 font-display text-xl font-semibold leading-snug text-growth-300 sm:text-2xl">
            Many Businesses. One Vision.{' '}
            <span className="bg-gradient-to-r from-growth-300 to-[#39A2FF] bg-clip-text text-transparent">Infinite Possibilities.</span>
          </p>
          <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-slate-300">{SITE.heroCopy}</p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link to="/" query={{ section: 'verticals' }} className="btn-primary group">
              Explore Our Verticals
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link to="/about" className="btn-glass">
              About SANTech
            </Link>
          </div>

          <dl className="mt-12 grid max-w-md grid-cols-3 divide-x divide-white/10 border-t border-white/10 pt-6">
            {[
              ['7', 'Business verticals'],
              ['4', 'Core pillars'],
              ['∞', 'Possibilities'],
            ].map(([n, label], i) => (
              <div key={label} className={cx(i > 0 && 'pl-5', i < 2 && 'pr-5')}>
                <dt className="sr-only">{label}</dt>
                <dd className="font-display text-3xl font-bold text-white">{n}</dd>
                <dd className="mt-1 text-[13px] text-slate-400">{label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <OrbitVisual />
      </div>
    </section>
  );
}

function HeroBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div className="dot-grid mask-radial absolute inset-0" />
      {/* atmospheric glows */}
      <div className="absolute -left-40 top-10 h-[420px] w-[420px] rounded-full bg-infinity/20 blur-[120px]" />
      <div className="absolute right-[-10%] top-[-10%] h-[520px] w-[520px] rounded-full bg-growth/15 blur-[130px]" />
      {/* horizon */}
      <div className="absolute left-1/2 top-[76%] aspect-[2.4/1] w-[170%] -translate-x-1/2 rounded-[100%] bg-grad-infinity opacity-60 blur-3xl" />
      <div className="absolute left-1/2 top-[87%] aspect-[2.4/1] w-[170%] -translate-x-1/2 rounded-[100%] border-t border-growth-300/50 bg-navy shadow-[0_-30px_120px_-20px_rgba(0,132,255,.55)]" />
      {/* network constellation */}
      <svg className="absolute right-0 top-0 h-full w-1/2 opacity-[0.18]" viewBox="0 0 600 600" preserveAspectRatio="xMaxYMin slice">
        <g stroke="#5EEAD4" strokeWidth="1" fill="none">
          <path d="M60 120 L180 80 L300 150 L420 90 L560 160" />
          <path d="M180 80 L240 230 L300 150 M420 90 L470 250 L560 160 M240 230 L380 300 L470 250" />
        </g>
        <g fill="#5EEAD4">
          {[[60, 120], [180, 80], [300, 150], [420, 90], [560, 160], [240, 230], [470, 250], [380, 300]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="3" />
          ))}
        </g>
      </svg>
    </div>
  );
}

function useReducedMotion() {
  // Starts false so the first render matches the pre-rendered HTML; the real preference is applied before paint.
  const [reduced, setReduced] = useState(false);
  useLayoutEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return undefined;
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

function OrbitVisual() {
  const reduced = useReducedMotion();
  const main = arcPath(R, 42);

  return (
    <div className="relative motion-safe:animate-fade-up [animation-delay:150ms]">
      {/* Desktop: orbital arc */}
      <div className="relative mx-auto hidden aspect-[520/480] w-full max-w-[560px] lg:block">
        <svg viewBox={`0 0 ${BOX.w} ${BOX.h}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="orbit-stroke" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0084FF" stopOpacity="0" />
              <stop offset="18%" stopColor="#0084FF" />
              <stop offset="60%" stopColor="#14B8A6" />
              <stop offset="100%" stopColor="#14B8A6" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="orbit-core" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0084FF" stopOpacity=".35" />
              <stop offset="100%" stopColor="#0084FF" stopOpacity="0" />
            </radialGradient>
            <filter id="orbit-blur" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>
          <circle cx={CENTER.x} cy={CENTER.y} r="250" fill="url(#orbit-core)" />
          <path d={arcPath(440, 40)} fill="none" stroke="rgba(255,255,255,.12)" strokeDasharray="2 7" />
          <path d={arcPath(330, 46)} fill="none" stroke="rgba(255,255,255,.08)" />
          <path d={main} fill="none" stroke="url(#orbit-stroke)" strokeWidth="8" opacity=".55" filter="url(#orbit-blur)" />
          <path d={main} fill="none" stroke="url(#orbit-stroke)" strokeWidth="2" />
          {!reduced && (
            <circle r="4" fill="#5EEAD4">
              <animateMotion dur="7s" repeatCount="indefinite" path={main} />
            </circle>
          )}
        </svg>

        <LogoMark onDark className="absolute right-[-6%] top-1/2 w-[46%] -translate-y-1/2 opacity-[0.07]" />

        <ul>
          {PILLARS.map((p, i) => {
            const { x, y } = nodePos(NODE_ANGLES[i]);
            return (
              <li
                key={p.id}
                className="absolute -translate-y-1/2"
                style={{ left: `calc(${(x / BOX.w) * 100}% - 28px)`, top: `${(y / BOX.h) * 100}%` }}
              >
                <PillarNode pillar={p} />
              </li>
            );
          })}
        </ul>
      </div>

      {/* Mobile & tablet: pillar cards */}
      <ul className="grid gap-3 sm:grid-cols-2 lg:hidden">
        {PILLARS.map((p) => {
          const Icon = p.icon;
          return (
            <li key={p.id}>
              <Link
                to={p.to}
                className="glass group flex items-center gap-4 rounded-2xl p-4 transition hover:border-growth-400/60 hover:bg-white/10"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-white/20 text-growth-300">
                  <Icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="block font-display font-semibold text-white">{p.title}</span>
                  <span className="block text-sm text-slate-300">{p.text}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function PillarNode({ pillar: p }) {
  const Icon = p.icon;
  return (
    <Link to={p.to} className="group flex items-center gap-4 rounded-full pr-3 outline-offset-4">
      <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-full border border-white/25 bg-navy/70 text-growth-300 backdrop-blur-md transition duration-300 group-hover:scale-110 group-hover:border-growth-300 group-hover:text-white group-hover:shadow-[0_0_0_6px_rgba(20,184,166,.14),0_0_36px_rgba(20,184,166,.55)] group-focus-visible:border-growth-300">
        <span className="absolute inset-0 rounded-full border border-growth-300/40 opacity-0 group-hover:opacity-100 motion-safe:group-hover:animate-pulse-ring" />
        <Icon className="h-6 w-6" />
      </span>
      <span className="transition-transform duration-300 group-hover:translate-x-1">
        <span className="flex items-center gap-1.5 font-display text-[17px] font-semibold text-white">
          {p.title}
          <ArrowRight className="h-4 w-4 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
        </span>
        <span className="block text-sm text-slate-300">{p.text}</span>
      </span>
    </Link>
  );
}
