import { useState } from 'react';
import { Check, Copy, Download, Target, Eye } from 'lucide-react';
import Link from '../components/Link.jsx';
import { LogoMark, LogoLockup } from '../components/Logo.jsx';
import { Reveal, SectionHeader } from '../components/Reveal.jsx';
import { PageHero, CtaBand } from '../components/Sections.jsx';
import { VERTICALS } from '../data/verticals.js';
import { VALUES, ROADMAP, BRAND_COLORS, SITE } from '../data/site.js';
import { rgba } from '../lib/utils.js';

const MARK_MEANING = [
  {
    title: 'Interlocking loops',
    text: 'Two Obsidian Navy loops with 180° rotational symmetry — specialised businesses linked into one balanced, continuous system.',
  },
  {
    title: 'Bidirectional growth blades',
    text: 'Growth Teal arrow-blades charge through the centre in both directions: momentum that flows from us to our clients and back again.',
  },
  {
    title: 'The S-Infinity form',
    text: 'Read one way it is an “S” for SANTech; read another it is ∞ — many businesses, one vision, infinite possibilities.',
  },
];

const DOWNLOADS = [
  { label: 'Symbol (SVG)', file: `${import.meta.env.BASE_URL}brand/santech_infinity_final_symbol.svg` },
  { label: 'Light lockup (SVG)', file: `${import.meta.env.BASE_URL}brand/santech_infinity_final_stacked_light.svg` },
  { label: 'Dark lockup (SVG)', file: `${import.meta.env.BASE_URL}brand/santech_infinity_final_stacked_dark.svg` },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', to: '/' }, { label: 'About' }]}
        eyebrow="About SANTech Infinity"
        title="Many Businesses. One Vision. Infinite Possibilities."
        subtitle={SITE.positioning}
        glow="rgba(20,184,166,.35)"
      />

      <section aria-labelledby="story-title" className="bg-white py-20 sm:py-24">
        <div className="container-site grid gap-12 lg:grid-cols-[1.05fr_.95fr] lg:gap-20">
          <div>
            <SectionHeader id="story-title" align="left" eyebrow="Who we are" title="A diversified group built for real-world impact" />
            <Reveal className="mt-8 space-y-5 text-[17px] leading-relaxed text-slate-600">
              <p>
                SANTech Infinity is the parent identity of a growing family of businesses — spanning applied AI, enterprise software, cloud,
                commerce, print and packaging, consulting and ventures.
              </p>
              <p>
                Each vertical is focused and specialised. Together they form one ecosystem with shared standards, shared talent and a shared
                commitment to practical, measurable outcomes for the people and organisations we serve.
              </p>
            </Reveal>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
            {[
              { icon: Target, title: 'Our Mission', text: 'To build practical technology and business solutions that create measurable, real-world impact for people, enterprises and communities.' },
              { icon: Eye, title: 'Our Vision', text: 'To become a trusted, globally minded ecosystem where many businesses grow together under one vision — with infinite possibilities.' },
            ].map((c, i) => {
              const Icon = c.icon;
              return (
                <Reveal key={c.title} delay={i * 100} className="rounded-2xl border border-line bg-cloud p-7">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-navy text-growth-300">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 text-xl font-semibold">{c.title}</h3>
                  <p className="mt-2 leading-relaxed text-slate-600">{c.text}</p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section aria-labelledby="values-title" className="bg-cloud py-20 sm:py-24">
        <div className="container-site">
          <SectionHeader id="values-title" eyebrow="Our values" title="What we stand for" />
          <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map((val, i) => {
              const Icon = val.icon;
              return (
                <Reveal as="li" key={val.title} delay={(i % 3) * 70} className="card flex gap-4 p-6 transition hover:shadow-soft">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-growth/10 text-growth-600">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-display font-semibold text-navy">{val.title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-slate-600">{val.text}</span>
                  </span>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </section>

      <section aria-labelledby="mark-title" className="relative overflow-hidden bg-navy py-20 text-white sm:py-28">
        <div aria-hidden="true" className="dot-grid mask-radial absolute inset-0" />
        <div className="container-site relative grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <Reveal className="relative">
            <div aria-hidden="true" className="absolute inset-0 m-auto h-3/4 w-3/4 rounded-full bg-growth/20 blur-3xl" />
            <LogoMark onDark title="SANTech Infinity S-Infinity symbol" className="relative mx-auto w-full max-w-[460px]" />
            <div className="relative mt-10 flex justify-center">
              <LogoLockup onDark markClassName="h-9 w-auto" />
            </div>
          </Reveal>
          <div>
            <SectionHeader id="mark-title" align="left" onDark eyebrow="Our identity" title="The meaning behind the mark" />
            <ol className="mt-10 space-y-6">
              {MARK_MEANING.map((m, i) => (
                <Reveal as="li" key={m.title} delay={i * 90} className="flex gap-5">
                  <span className="font-display text-sm font-bold text-growth-300">0{i + 1}</span>
                  <span>
                    <span className="block font-display text-lg font-semibold text-white">{m.title}</span>
                    <span className="mt-1 block leading-relaxed text-slate-300">{m.text}</span>
                  </span>
                </Reveal>
              ))}
            </ol>
            <Reveal className="mt-10 flex flex-wrap gap-3">
              {DOWNLOADS.map((d) => (
                <a key={d.file} href={d.file} download className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:border-growth hover:bg-growth/10">
                  <Download className="h-4 w-4" /> {d.label}
                </a>
              ))}
            </Reveal>
          </div>
        </div>

        <div className="container-site relative mt-20">
          <h3 className="text-center font-display text-sm font-bold uppercase tracking-[0.18em] text-slate-400">Brand palette</h3>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {BRAND_COLORS.map((c) => (
              <li key={c.hex}>
                <Swatch color={c} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="structure-title" className="bg-white py-20 sm:py-24">
        <div className="container-site">
          <SectionHeader id="structure-title" eyebrow="Group structure" title="One group. Seven verticals." subtitle="A single parent brand with focused businesses, each led with its own expertise." />
          <Reveal className="mt-14 flex flex-col items-center">
            <div className="flex items-center gap-3 rounded-2xl bg-navy px-6 py-4 shadow-lift">
              <LogoLockup onDark />
            </div>
            <span aria-hidden="true" className="h-10 w-px bg-line" />
            <div aria-hidden="true" className="hidden h-px w-[86%] bg-line lg:block" />
            <ul className="mt-0 grid w-full gap-3 sm:grid-cols-2 lg:mt-0 lg:grid-cols-7">
              {VERTICALS.map((v) => {
                const Icon = v.icon;
                return (
                  <li key={v.id} className="flex flex-col items-center">
                    <span aria-hidden="true" className="hidden h-6 w-px bg-line lg:block" />
                    <Link
                      to={`/verticals/${v.id}`}
                      className="group flex w-full items-center gap-3 rounded-xl border border-line bg-white p-3 transition hover:-translate-y-0.5 hover:shadow-soft lg:flex-col lg:p-4 lg:text-center"
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg" style={{ background: rgba(v.color, 0.12), color: v.color }}>
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-display text-sm font-semibold text-navy">{v.short}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="roadmap-title" className="bg-cloud py-20 sm:py-24">
        <div className="container-site">
          <SectionHeader id="roadmap-title" eyebrow="Our roadmap" title="Building the ecosystem, step by step" />
          <ol className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {ROADMAP.map((r, i) => (
              <Reveal as="li" key={r.phase} delay={i * 90} className="relative rounded-2xl border border-line bg-white p-6">
                <span className="absolute inset-x-0 top-0 h-1 rounded-t-2xl bg-grad-innovation" style={{ opacity: 0.4 + i * 0.2 }} aria-hidden="true" />
                <span className="font-display text-sm font-bold text-infinity-600">Phase {r.phase}</span>
                <h3 className="mt-2 text-xl font-semibold">{r.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{r.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <CtaBand title="Grow with SANTech Infinity" text="Clients, partners, founders and future colleagues — we’d love to hear from you." secondary={{ label: 'Read our insights', to: '/insights' }} />
    </>
  );
}

function Swatch({ color: c }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(c.hex);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      className="group w-full overflow-hidden rounded-2xl border border-white/10 bg-white/5 text-left transition hover:border-white/30"
      aria-label={`Copy ${c.name} ${c.hex}`}
    >
      <span className="block h-20 border-b border-white/10" style={{ background: c.hex }} />
      <span className="flex items-start justify-between gap-2 p-4">
        <span>
          <span className="block text-sm font-semibold text-white">{c.name}</span>
          <span className="block font-mono text-xs text-slate-400">{c.hex}</span>
          <span className="mt-1 block text-xs text-slate-500">{c.role}</span>
        </span>
        {copied ? <Check className="h-4 w-4 text-growth-300" /> : <Copy className="h-4 w-4 text-slate-500 transition group-hover:text-white" />}
      </span>
    </button>
  );
}
