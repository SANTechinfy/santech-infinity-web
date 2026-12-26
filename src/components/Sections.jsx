import { ArrowRight, Layers, Infinity as InfinityIcon, ShieldCheck } from 'lucide-react';
import Link from './Link.jsx';
import { LogoMark } from './Logo.jsx';
import { Reveal, SectionHeader } from './Reveal.jsx';
import { VERTICALS } from '../data/verticals.js';
import { cx, rgba } from '../lib/utils.js';

/* ───────────── Our Business Verticals (4 top / 3 centred bottom) ───────────── */

export function VerticalsGrid() {
  return (
    <section id="verticals" aria-labelledby="verticals-title" className="relative bg-cloud py-20 sm:py-28">
      <div aria-hidden="true" className="dot-grid-dark absolute inset-x-0 top-0 h-64 [mask-image:linear-gradient(to_bottom,#000,transparent)]" />
      <div className="container-site relative">
        <SectionHeader id="verticals-title" eyebrow="The SANTech Group" title="Our Business Verticals" subtitle="A Unified Group. Multiple Growth Engines." />

        <ul className="mt-14 flex flex-wrap justify-center gap-4 sm:gap-6">
          {VERTICALS.map((v, i) => (
            <Reveal
              as="li"
              key={v.id}
              delay={(i % 4) * 70}
              className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)]"
            >
              <VerticalCard v={v} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function VerticalCard({ v, compact = false }) {
  const Icon = v.icon;
  return (
    <Link
      to={`/verticals/${v.id}`}
      aria-label={`Explore ${v.name}`}
      className={cx(
        'group relative flex h-full items-center gap-4 overflow-hidden rounded-2xl border border-line bg-white p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lift sm:flex-col sm:items-start sm:p-6',
        compact && 'sm:p-5',
      )}
      style={{ '--accent': v.color }}
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100"
        style={{ background: v.color }}
      />
      <span
        className="grid h-12 w-12 shrink-0 place-items-center rounded-xl transition duration-300 group-hover:scale-110"
        style={{ background: rgba(v.color, 0.12), color: v.color }}
      >
        <Icon className="h-6 w-6" />
      </span>
      <span className="min-w-0 flex-1 sm:flex sm:w-full sm:flex-1 sm:flex-col">
        <span className="block font-display text-[17px] font-semibold text-navy sm:mt-1">{v.name}</span>
        <span className="mt-1 block text-sm leading-relaxed text-slate-600 sm:mt-2">{v.summary}</span>
        <span className="mt-auto hidden items-center gap-1.5 pt-5 text-sm font-semibold sm:inline-flex" style={{ color: v.ink }}>
          Explore <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </span>
      </span>
      <ArrowRight className="h-5 w-5 shrink-0 sm:hidden" style={{ color: v.ink }} />
    </Link>
  );
}

/* ───────────── One Vision band (home) ───────────── */

const VISION_POINTS = [
  {
    icon: ShieldCheck,
    title: 'One Vision',
    text: 'Shared brand, governance and quality standards across every SANTech business.',
  },
  {
    icon: Layers,
    title: 'Many Growth Engines',
    text: 'Seven specialised verticals, each focused on a distinct market and capability.',
  },
  {
    icon: InfinityIcon,
    title: 'Infinite Possibilities',
    text: 'Integrated, cross-vertical solutions that no single business could deliver alone.',
  },
];

export function VisionBand() {
  return (
    <section aria-labelledby="vision-title" className="bg-white py-20 sm:py-28">
      <div className="container-site grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative">
          <div className="relative overflow-hidden rounded-[2rem] bg-navy p-10 sm:p-14">
            <div aria-hidden="true" className="dot-grid absolute inset-0 opacity-60" />
            <div aria-hidden="true" className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-growth/30 blur-3xl" />
            <div aria-hidden="true" className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-infinity/30 blur-3xl" />
            <LogoMark onDark title="SANTech Infinity symbol" className="relative mx-auto w-full max-w-[360px] drop-shadow-[0_20px_40px_rgba(20,184,166,.25)]" />
            <div className="relative mt-10 grid gap-3 text-sm sm:grid-cols-2">
              <div className="glass rounded-xl p-4">
                <p className="font-display font-semibold text-white">Interlocking loops</p>
                <p className="mt-1 text-slate-400">Many businesses, one continuous system.</p>
              </div>
              <div className="glass rounded-xl p-4">
                <p className="font-display font-semibold text-white">Growth blades</p>
                <p className="mt-1 text-slate-400">Momentum that flows both ways.</p>
              </div>
            </div>
          </div>
        </Reveal>

        <div>
          <SectionHeader
            id="vision-title"
            align="left"
            eyebrow="Why SANTech Infinity"
            title="Two loops. One continuous journey."
            subtitle="Our S-Infinity symbol captures how we work: specialised businesses that interlock into one ecosystem — so clients get depth from each vertical and scale from the whole."
          />
          <ul className="mt-10 space-y-6">
            {VISION_POINTS.map((p, i) => {
              const Icon = p.icon;
              return (
                <Reveal as="li" key={p.title} delay={i * 90} className="flex gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy text-growth-300">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-display text-lg font-semibold text-navy">{p.title}</span>
                    <span className="mt-1 block text-slate-600">{p.text}</span>
                  </span>
                </Reveal>
              );
            })}
          </ul>
          <Reveal className="mt-10">
            <Link to="/solutions" className="btn-outline group">
              See integrated solutions <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ───────────── CTA band ───────────── */

export function CtaBand({
  title = 'Let’s build what’s next — together.',
  text = 'Tell us about your goals. We’ll bring the right mix of SANTech capabilities to the table.',
  primary = { label: 'Contact Us', to: '/contact' },
  secondary = { label: 'Explore Solutions', to: '/solutions' },
  background = 'linear-gradient(135deg, #0A1B3D 0%, #0084FF 55%, #14B8A6 100%)',
}) {
  return (
    <section aria-label="Call to action" className="bg-cloud py-16 sm:py-20">
      <div className="container-site">
        <Reveal className="relative overflow-hidden rounded-[2rem] px-8 py-14 text-center text-white sm:px-14" style={{ background }}>
          <div aria-hidden="true" className="dot-grid absolute inset-0 opacity-40" />
          <LogoMark onDark className="pointer-events-none absolute -right-10 -top-6 w-72 opacity-10" />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">{title}</h2>
            <p className="mt-4 text-lg text-white/85">{text}</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to={primary.to} query={primary.query} className="btn bg-white text-navy shadow-lg hover:bg-navy hover:text-white">
                {primary.label} <ArrowRight className="h-4 w-4" />
              </Link>
              {secondary && (
                <Link to={secondary.to} query={secondary.query} className="btn-glass">
                  {secondary.label}
                </Link>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────── Inner page hero ───────────── */

export function PageHero({ eyebrow, title, subtitle, children, background, glow = 'rgba(0,132,255,.35)', crumbs = [] }) {
  return (
    <section
      className="relative isolate overflow-hidden bg-navy pb-20 pt-32 text-white sm:pb-24 sm:pt-40"
      style={background ? { background } : undefined}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="dot-grid mask-radial absolute inset-0" />
        <div className="absolute right-[-10%] top-[-30%] h-[560px] w-[560px] rounded-full blur-[120px]" style={{ background: glow }} />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
      </div>
      <div className="container-site relative motion-safe:animate-fade-up">
        {crumbs.length > 0 && <Breadcrumbs items={crumbs} />}
        {eyebrow && <p className="eyebrow text-growth-300">{eyebrow}</p>}
        <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-[1.05] tracking-[-0.03em] text-white sm:text-5xl lg:text-6xl">{title}</h1>
        {subtitle && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}

export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex flex-wrap items-center gap-2 text-sm text-slate-400">
        {items.map((c, i) => (
          <li key={c.label} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {c.to ? (
              <Link to={c.to} query={c.query} className="transition hover:text-white">
                {c.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-slate-200">
                {c.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
