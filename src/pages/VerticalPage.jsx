import { useId, useRef, useState } from 'react';
import { ArrowRight, Check, ChevronDown } from 'lucide-react';
import Link from '../components/Link.jsx';
import { Reveal, SectionHeader } from '../components/Reveal.jsx';
import { Breadcrumbs, CtaBand, VerticalCard } from '../components/Sections.jsx';
import { VERTICALS, VERTICAL_MAP } from '../data/verticals.js';
import { cx, rgba } from '../lib/utils.js';
import NotFound from './NotFound.jsx';

export default function VerticalPage({ id }) {
  const v = VERTICAL_MAP[id];
  if (!v) return <NotFound />;
  const index = VERTICALS.indexOf(v) + 1;

  return (
    <>
      <VerticalHero v={v} index={index} />
      <VerticalSwitcher current={v.id} />

      <section id="offerings" aria-labelledby="offerings-title" className="bg-cloud py-20 sm:py-24">
        <div className="container-site">
          <SectionHeader
            id="offerings-title"
            eyebrow={v.offeringsLabel}
            title={`What ${v.name} delivers`}
            subtitle={v.summary}
            accent={v.color}
          />
          <ul className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {v.offerings.map((o, i) => (
              <Reveal as="li" key={o.title} delay={(i % 3) * 80}>
                <OfferingCard o={o} v={v} />
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="process-title" className="bg-white py-20 sm:py-24">
        <div className="container-site">
          <SectionHeader id="process-title" eyebrow="How we engage" title="A clear path from idea to impact" accent={v.color} />
          <ol className="relative mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <span aria-hidden="true" className="absolute left-0 right-0 top-7 hidden h-px lg:block" style={{ background: `linear-gradient(90deg, transparent, ${rgba(v.color, 0.5)}, transparent)` }} />
            {v.process.map((step, i) => (
              <Reveal as="li" key={step.title} delay={i * 90} className="relative">
                <span
                  className="relative grid h-14 w-14 place-items-center rounded-2xl border bg-white font-display text-lg font-bold shadow-soft"
                  style={{ borderColor: rgba(v.color, 0.35), color: v.ink }}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-slate-600">{step.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="related-title" className="border-t border-line bg-cloud py-20">
        <div className="container-site">
          <SectionHeader id="related-title" eyebrow="Better together" title="Works well with" subtitle="Combine verticals for integrated, end-to-end outcomes." accent={v.color} />
          <ul className="mt-12 grid gap-5 md:grid-cols-3">
            {v.related.map((rid, i) => (
              <Reveal as="li" key={rid} delay={i * 80}>
                <VerticalCard v={VERTICAL_MAP[rid]} compact />
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand
        title={`Ready to explore ${v.name}?`}
        text="Share your goals and we’ll set up a tailored walkthrough with the right experts."
        primary={{ label: v.cta, to: '/contact', query: { interest: v.id } }}
        secondary={{ label: 'All verticals', to: '/', query: { section: 'verticals' } }}
        background={v.gradient}
      />
    </>
  );
}

function VerticalHero({ v, index }) {
  const Icon = v.icon;
  return (
    <section className="relative isolate overflow-hidden pb-20 pt-32 text-white sm:pt-36 lg:pb-24" style={{ background: v.gradient }}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="dot-grid mask-radial absolute inset-0" />
        <div className="absolute inset-0" style={{ background: `radial-gradient(640px circle at 78% 40%, ${rgba(v.color, 0.35)}, transparent 65%)` }} />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
      </div>

      <div className="container-site grid items-center gap-12 lg:grid-cols-[1.1fr_.9fr]">
        <div className="motion-safe:animate-fade-up">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Verticals', to: '/', query: { section: 'verticals' } },
              { label: v.short },
            ]}
          />
          <p className="glass inline-flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 text-[13px] font-medium text-slate-200">
            <span className="grid h-7 w-7 place-items-center rounded-full" style={{ background: v.color }}>
              <Icon className="h-4 w-4 text-white" />
            </span>
            Business Vertical {String(index).padStart(2, '0')}
          </p>
          <h1 className="mt-6 text-4xl font-bold leading-[1.05] tracking-[-0.03em] text-white sm:text-5xl xl:text-6xl">{v.name}</h1>
          <p className="mt-5 font-display text-xl font-semibold leading-snug sm:text-2xl" style={{ color: v.light }}>
            {v.tagline}
          </p>
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-slate-300">{v.intro}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/contact"
              query={{ interest: v.id }}
              className="btn text-white shadow-lg transition hover:brightness-110"
              style={{ background: v.ink, boxShadow: `0 12px 30px -12px ${rgba(v.color, 0.8)}` }}
            >
              {v.cta} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to={`/verticals/${v.id}`} query={{ section: 'offerings' }} className="btn-glass">
              Explore {v.offeringsLabel.replace('Featured ', '')}
            </Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Focus areas">
            {v.keywords.map((k) => (
              <li key={k} className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[13px] text-slate-200">
                {k}
              </li>
            ))}
          </ul>
        </div>

        <VerticalVisual v={v} />
      </div>
    </section>
  );
}

/** Abstract product/tech visual: orbit rings, glowing core and floating glass offering chips. */
function VerticalVisual({ v }) {
  const Icon = v.icon;
  const chips = v.offerings.slice(0, 3);
  // Chip placements keep clear of the central orb (which spans 33%–67% on both axes).
  const positions = ['left-0 top-[6%]', 'right-0 top-[20%]', 'left-[8%] bottom-[5%]'];
  return (
    <div aria-hidden="true" className="relative mx-auto aspect-square w-full max-w-[300px] sm:max-w-[460px] motion-safe:animate-fade-up [animation-delay:120ms]">
      <div className="absolute inset-[4%] rounded-full border border-white/10" />
      <div className="absolute inset-[18%] rounded-full border border-dashed border-white/15 motion-safe:animate-spin-slow" />
      <div className="absolute inset-[32%] rounded-full border border-white/10" />
      <svg viewBox="0 0 100 100" className="absolute inset-0 hidden h-full w-full sm:block">
        <g stroke={rgba(v.color, 0.55)} strokeWidth=".35" strokeDasharray="1.2 1.2" fill="none">
          <path d="M50 50 L24 13" />
          <path d="M50 50 L76 27" />
          <path d="M50 50 L33 88" />
        </g>
        {[[50, 4], [96, 50], [50, 96], [4, 50], [82, 82], [18, 50]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r=".9" fill={v.light} opacity=".7" />
        ))}
      </svg>
      <div className="absolute left-1/2 top-1/2 grid h-[34%] w-[34%] -translate-x-1/2 -translate-y-1/2 place-items-center">
        <span className="absolute inset-0 rounded-[2rem] opacity-60 blur-2xl" style={{ background: v.color }} />
        <span
          className="relative grid h-full w-full place-items-center rounded-[2rem] border border-white/25 shadow-2xl"
          style={{ background: `linear-gradient(135deg, ${v.color}, ${rgba(v.color, 0.55)})` }}
        >
          <Icon className="h-1/2 w-1/2 text-white" strokeWidth={1.5} />
        </span>
      </div>
      {chips.map((o, i) => {
        const ChipIcon = o.icon;
        return (
          <div
            key={o.title}
            className={cx('glass absolute hidden max-w-[200px] items-center gap-3 rounded-2xl p-3 pr-4 shadow-xl motion-safe:animate-float sm:flex', positions[i])}
            style={{ animationDelay: `${i * 1.1}s` }}
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl" style={{ background: rgba(v.color, 0.25), color: v.light }}>
              <ChipIcon className="h-[18px] w-[18px]" />
            </span>
            <span className="text-[13px] font-semibold leading-tight text-white">{o.title}</span>
          </div>
        );
      })}
    </div>
  );
}

/** Horizontal vertical switcher — arrow keys move between items. */
function VerticalSwitcher({ current }) {
  const listRef = useRef(null);
  const onKeyDown = (e) => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
    const links = Array.from(listRef.current.querySelectorAll('a'));
    const i = links.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: links.length - 1 }[e.key];
    links[(next + links.length) % links.length].focus();
  };
  return (
    <nav aria-label="Switch vertical" className="sticky top-[72px] z-30 border-b border-line bg-white/90 backdrop-blur-xl">
      <div className="container-site">
        <ul ref={listRef} onKeyDown={onKeyDown} className="no-scrollbar -mx-2 flex gap-1 overflow-x-auto py-2.5">
          {VERTICALS.map((v) => {
            const Icon = v.icon;
            const active = v.id === current;
            return (
              <li key={v.id} className="shrink-0">
                <Link
                  to={`/verticals/${v.id}`}
                  aria-current={active ? 'page' : undefined}
                  className={cx(
                    'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition',
                    active ? 'text-white shadow-soft' : 'text-slate-600 hover:bg-slate-100 hover:text-navy',
                  )}
                  style={active ? { background: v.ink } : undefined}
                >
                  <Icon className="h-4 w-4" style={active ? undefined : { color: v.color }} />
                  {v.short}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}

function OfferingCard({ o, v }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const Icon = o.icon;
  const many = o.features.length > 4;

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-line bg-white p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-7">
      <span
        className="grid h-12 w-12 place-items-center rounded-xl transition duration-300 group-hover:scale-110"
        style={{ background: rgba(v.color, 0.12), color: v.color }}
      >
        <Icon className="h-6 w-6" />
      </span>
      <h3 className="mt-5 text-lg font-semibold">{o.title}</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{o.desc}</p>

      <div
        id={panelId}
        aria-hidden={!open}
        className={cx('grid transition-[grid-template-rows,opacity] duration-300 ease-out', open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}
      >
        <div className="overflow-hidden">
          {many && <p className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">{o.features.length} modules</p>}
          <ul className={cx('mt-4 grid gap-2.5 text-sm text-slate-700', many && 'mt-3 sm:grid-cols-1')}>
            {o.features.map((f, i) => (
              <li key={f} className="flex items-start gap-2.5">
                {many ? (
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md text-[10px] font-bold" style={{ background: rgba(v.color, 0.12), color: v.ink }}>
                    {i + 1}
                  </span>
                ) : (
                  <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: v.color }} strokeWidth={2.5} />
                )}
                {f}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-auto flex items-center gap-3 pt-6">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((x) => !x)}
          className="inline-flex items-center gap-1 rounded-full px-1 py-2 text-sm font-semibold transition hover:opacity-80"
          style={{ color: v.ink }}
        >
          {open ? 'Show Less' : 'Learn More'}
          <ChevronDown className={cx('h-4 w-4 transition-transform', open && 'rotate-180')} />
        </button>
        <Link
          to="/contact"
          query={{ interest: v.id, topic: o.title }}
          className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-[color:var(--ring)] px-4 py-2 text-sm font-semibold text-[color:var(--ink)] transition hover:border-[color:var(--ink)] hover:bg-[color:var(--ink)] hover:text-white"
          style={{ '--ring': rgba(v.color, 0.4), '--ink': v.ink }}
        >
          {v.cta}
        </Link>
      </div>
    </article>
  );
}
