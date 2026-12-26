import { useId, useRef, useState } from 'react';
import { ChevronDown, Clock, PlayCircle } from 'lucide-react';
import { Reveal, SectionHeader } from '../components/Reveal.jsx';
import { PageHero } from '../components/Sections.jsx';
import Ecosystem from '../components/Ecosystem.jsx';
import { YouTubeIcon } from '../components/BrandIcons.jsx';
import { INSIGHTS, INSIGHT_TOPICS, VIDEO_SERIES, SITE } from '../data/site.js';
import { cx } from '../lib/utils.js';

const TOPIC_COLORS = {
  AI: '#8A2BE2',
  Cloud: '#14B8A6',
  Commerce: '#F97316',
  Leadership: '#0084FF',
  Ventures: '#D97706',
};

export default function InsightsPage() {
  const [topic, setTopic] = useState('All');
  const tabsRef = useRef(null);
  const panelId = useId();
  const list = topic === 'All' ? INSIGHTS : INSIGHTS.filter((a) => a.topic === topic);

  const onTabKey = (e) => {
    const i = INSIGHT_TOPICS.indexOf(topic);
    const map = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: INSIGHT_TOPICS.length - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    const next = INSIGHT_TOPICS[(map[e.key] + INSIGHT_TOPICS.length) % INSIGHT_TOPICS.length];
    setTopic(next);
    requestAnimationFrame(() => tabsRef.current?.querySelector(`[data-topic="${next}"]`)?.focus());
  };

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Insights' }]}
        eyebrow="SANTech Insights"
        title="Ideas worth building on."
        subtitle="Weekly ideas on AI, cloud scale, leadership, and building diversified businesses — written by the people doing the work."
        glow="rgba(20,184,166,.35)"
      />

      <section aria-labelledby="articles-title" className="bg-cloud py-20 sm:py-24">
        <div className="container-site">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeader id="articles-title" align="left" eyebrow="Latest" title="Articles & playbooks" />
            <div ref={tabsRef} role="tablist" aria-label="Filter by topic" className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              {INSIGHT_TOPICS.map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  data-topic={t}
                  aria-selected={topic === t}
                  aria-controls={panelId}
                  tabIndex={topic === t ? 0 : -1}
                  onClick={() => setTopic(t)}
                  onKeyDown={onTabKey}
                  className={cx(
                    'shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition',
                    topic === t ? 'border-navy bg-navy text-white' : 'border-line bg-white text-slate-600 hover:border-slate-300 hover:text-navy',
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div id={panelId} role="tabpanel" aria-label={`${topic} articles`} className="mt-12">
            <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {list.map((a, i) => (
                <Reveal as="li" key={a.id} delay={(i % 3) * 70}>
                  <ArticleCard a={a} />
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="videos-title" className="relative overflow-hidden bg-navy py-20 text-white sm:py-24">
        <div aria-hidden="true" className="dot-grid mask-radial absolute inset-0" />
        <div className="container-site relative">
          <SectionHeader id="videos-title" onDark eyebrow="On YouTube" title="Video series" subtitle="Demos and deep dives you can apply the same day." />
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {VIDEO_SERIES.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 80}>
                <article className="group overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:border-white/25">
                  <div className="relative grid aspect-video place-items-center overflow-hidden bg-grad-infinity">
                    <div aria-hidden="true" className="dot-grid absolute inset-0 opacity-50" />
                    <PlayCircle className="relative h-14 w-14 text-white/90 transition group-hover:scale-110" strokeWidth={1.4} />
                    <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-navy/60 px-2.5 py-1 text-[11px] font-semibold backdrop-blur">
                      <YouTubeIcon className="h-3.5 w-3.5 text-[#FF4D4D]" /> Series
                    </span>
                  </div>
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-white">{s.title}</h3>
                    <p className="mt-2 text-sm text-slate-300">{s.text}</p>
                    {SITE.social.youtube ? (
                      <a href={SITE.social.youtube} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm font-semibold text-growth-300 hover:text-white">
                        Watch on YouTube →
                      </a>
                    ) : (
                      <p className="mt-4 text-sm font-semibold text-slate-400">Episodes coming soon</p>
                    )}
                  </div>
                </article>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <Ecosystem />
    </>
  );
}

function ArticleCard({ a }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const color = TOPIC_COLORS[a.topic] ?? '#0084FF';
  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-white p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="flex items-center justify-between text-[13px]">
        <span className="rounded-full px-2.5 py-1 font-semibold" style={{ background: `${color}1A`, color }}>
          {a.topic}
        </span>
        <span className="inline-flex items-center gap-1 text-slate-500">
          <Clock className="h-3.5 w-3.5" /> {a.read}
        </span>
      </div>
      <h3 className="mt-4 text-lg font-semibold leading-snug">{a.title}</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{a.excerpt}</p>
      <div id={id} aria-hidden={!open} className={cx('grid transition-[grid-template-rows,opacity] duration-300', open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}>
        <div className="overflow-hidden">
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">Key takeaways</p>
          <ol className="mt-3 space-y-2 text-sm text-slate-700">
            {a.takeaways.map((t, i) => (
              <li key={t} className="flex gap-2.5">
                <span className="font-display font-bold" style={{ color }}>
                  {i + 1}.
                </span>
                {t}
              </li>
            ))}
          </ol>
        </div>
      </div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="mt-auto inline-flex items-center gap-1 self-start pt-5 text-sm font-semibold text-infinity-600 hover:text-growth-600"
      >
        {open ? 'Hide takeaways' : 'Key takeaways'}
        <ChevronDown className={cx('h-4 w-4 transition-transform', open && 'rotate-180')} />
      </button>
    </article>
  );
}
