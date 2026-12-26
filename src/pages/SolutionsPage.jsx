import { ArrowRight, Check } from 'lucide-react';
import Link from '../components/Link.jsx';
import { Reveal, SectionHeader } from '../components/Reveal.jsx';
import { PageHero, CtaBand } from '../components/Sections.jsx';
import { SOLUTIONS, INDUSTRIES, ENGAGEMENT_MODELS } from '../data/site.js';
import { VERTICAL_MAP } from '../data/verticals.js';
import { rgba } from '../lib/utils.js';

export default function SolutionsPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Solutions' }]}
        eyebrow="Integrated Solutions"
        title="One partner. Seven capabilities. Complete outcomes."
        subtitle="Real business problems rarely fit inside a single service line. Our integrated solutions combine SANTech verticals into one accountable team."
        glow="rgba(138,43,226,.35)"
      >
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link to="/contact" query={{ interest: 'integrated' }} className="btn-primary">
            Discuss your challenge <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/" query={{ section: 'verticals' }} className="btn-glass">
            Browse verticals
          </Link>
        </div>
      </PageHero>

      <section aria-labelledby="solutions-title" className="bg-cloud py-20 sm:py-24">
        <div className="container-site">
          <SectionHeader id="solutions-title" eyebrow="Cross-vertical" title="Integrated solutions" subtitle="Pre-shaped offerings that bring the right verticals together from day one." />
          <ul className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SOLUTIONS.map((s, i) => {
              const Icon = s.icon;
              return (
                <Reveal as="li" key={s.id} delay={(i % 3) * 80}>
                  <article className="group flex h-full flex-col rounded-2xl border border-line bg-white p-7 transition duration-300 hover:-translate-y-1 hover:shadow-lift">
                    <span className="grid h-12 w-12 place-items-center rounded-xl bg-grad-innovation text-white shadow-glow">
                      <Icon className="h-6 w-6" />
                    </span>
                    <h3 className="mt-5 text-xl font-semibold">{s.title}</h3>
                    <p className="mt-2 text-slate-600">{s.summary}</p>
                    <ul className="mt-5 space-y-2 text-sm text-slate-700">
                      {s.includes.map((inc) => (
                        <li key={inc} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-growth" strokeWidth={2.5} /> {inc}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto pt-6">
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">Powered by</p>
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {s.verticals.map((id) => {
                          const v = VERTICAL_MAP[id];
                          const VIcon = v.icon;
                          return (
                            <li key={id}>
                              <Link
                                to={`/verticals/${id}`}
                                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-semibold transition hover:brightness-95"
                                style={{ background: rgba(v.color, 0.1), color: v.ink }}
                              >
                                <VIcon className="h-3.5 w-3.5" /> {v.short}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </section>

      <section aria-labelledby="models-title" className="bg-white py-20 sm:py-24">
        <div className="container-site grid gap-14 lg:grid-cols-[.9fr_1.1fr] lg:gap-20">
          <SectionHeader
            id="models-title"
            align="left"
            eyebrow="Engagement models"
            title="Work with us the way that suits you"
            subtitle="From a focused discovery sprint to a long-term strategic partnership — every engagement has clear outcomes, owners and governance."
          />
          <ol className="grid gap-4 sm:grid-cols-2">
            {ENGAGEMENT_MODELS.map((m, i) => (
              <Reveal as="li" key={m.title} delay={i * 80} className="rounded-2xl border border-line bg-cloud p-6">
                <span className="font-display text-sm font-bold text-infinity-600">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-2 text-lg font-semibold">{m.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{m.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="industries-title" className="relative overflow-hidden bg-navy py-20 text-white sm:py-24">
        <div aria-hidden="true" className="dot-grid mask-radial absolute inset-0" />
        <div className="container-site relative">
          <SectionHeader id="industries-title" onDark eyebrow="Industries" title="Built for growing businesses" subtitle="Patterns and accelerators we bring to the sectors we serve." />
          <ul className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {INDUSTRIES.map((ind, i) => {
              const Icon = ind.icon;
              return (
                <Reveal as="li" key={ind.title} delay={i * 60} className="glass flex flex-col items-center rounded-2xl px-4 py-6 text-center transition hover:border-growth-400/50 hover:bg-white/10">
                  <Icon className="h-7 w-7 text-growth-300" />
                  <span className="mt-3 text-sm font-semibold text-white">{ind.title}</span>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
