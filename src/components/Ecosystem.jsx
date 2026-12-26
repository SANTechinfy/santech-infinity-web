import { useId, useState } from 'react';
import { Send, Check, ArrowUpRight, Loader2, CircleCheck } from 'lucide-react';
import { LinkedInIcon, YouTubeIcon, InstagramIcon, XIcon, GitHubIcon } from './BrandIcons.jsx';
import { Reveal } from './Reveal.jsx';
import { SITE } from '../data/site.js';
import { submitForm, isEmail } from '../lib/forms.js';
import { cx } from '../lib/utils.js';

const PLATFORMS = [
  { id: 'linkedin', name: 'LinkedIn', role: 'Company Page', text: 'Company news, thought leadership and careers.', icon: LinkedInIcon, tint: '#0A66C2' },
  { id: 'youtube', name: 'YouTube', role: 'Demos & Deep Dives', text: 'Product demos, tutorials and long-form talks.', icon: YouTubeIcon, tint: '#FF0000' },
  { id: 'instagram', name: 'Instagram', role: 'Updates & Visuals', text: 'Behind the build, launches and short tips.', icon: InstagramIcon, tint: '#E1306C' },
  { id: 'x', name: 'X / GitHub', role: 'Releases & Open Source', text: 'Quick updates, release notes and code samples.', icon: XIcon, tint: '#070B14', secondary: { id: 'github', icon: GitHubIcon, label: 'GitHub' } },
];

/** Split band: "SANTech Insights" newsletter + Connected Platforms. */
export default function Ecosystem({ id = 'subscribe' }) {
  return (
    <section id={id} aria-labelledby="ecosystem-title" className="bg-mist py-20 sm:py-24">
      <div className="container-site grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
        <Reveal>
          <NewsletterCard />
        </Reveal>

        <Reveal delay={120}>
          <p className="eyebrow text-growth-600">Digital Ecosystem</p>
          <h2 id="ecosystem-title" className="mt-3 text-3xl font-bold tracking-[-0.02em] sm:text-4xl">
            Connected Platforms
          </h2>
          <p className="mt-3 max-w-lg text-slate-600">
            Follow SANTech Infinity across channels — one consistent voice, tailored to every platform.
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {PLATFORMS.map((p) => (
              <li key={p.id}>
                <PlatformCard platform={p} />
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

function PlatformCard({ platform: p }) {
  const url = SITE.social[p.id];
  const Icon = p.icon;
  const Secondary = p.secondary?.icon;
  const secondaryUrl = p.secondary ? SITE.social[p.secondary.id] : '';
  return (
    <div
      className={cx(
        'group relative flex h-full flex-col rounded-2xl border border-line bg-white p-5 transition duration-300',
        url && 'focus-within:ring-2 focus-within:ring-infinity hover:-translate-y-1 hover:border-navy hover:bg-navy hover:shadow-lift',
      )}
    >
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-navy text-white transition group-hover:bg-white group-hover:text-navy">
            <Icon className="h-5 w-5" />
          </span>
          {Secondary && (
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-navy text-white transition group-hover:bg-white group-hover:text-navy">
              <Secondary className="h-5 w-5" />
            </span>
          )}
        </span>
        {url ? (
          <ArrowUpRight className="h-5 w-5 text-slate-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
        ) : (
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500">Coming soon</span>
        )}
      </div>
      <h3 className="mt-4 text-base font-semibold transition group-hover:text-white">
        {url ? (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="outline-none after:absolute after:inset-0 after:rounded-2xl after:content-['']"
          >
            {p.name}
          </a>
        ) : (
          p.name
        )}
      </h3>
      <p className="text-sm font-semibold" style={{ color: p.tint === '#070B14' ? '#0084FF' : p.tint }}>
        {p.role}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-slate-600 transition group-hover:text-slate-300">{p.text}</p>
      {secondaryUrl && (
        <a
          href={secondaryUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="relative z-10 mt-3 text-sm font-semibold text-infinity-600 hover:underline group-hover:text-infinity-400"
        >
          Visit GitHub →
        </a>
      )}
    </div>
  );
}

function NewsletterCard() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | invalid | loading | sent | mailto | error
  const inputId = useId();
  const msgId = useId();

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!isEmail(email)) {
      setStatus('invalid');
      return;
    }
    setStatus('loading');
    try {
      const result = await submitForm({
        subject: 'Subscribe me to SANTech Insights',
        fields: { Email: email, Request: 'Please add me to the SANTech Insights weekly newsletter.' },
      });
      setStatus(result);
    } catch {
      setStatus('error');
    }
  };

  const messages = {
    invalid: { tone: 'text-rose-600', text: 'Please enter a valid email address.' },
    sent: { tone: 'text-growth-600', text: 'You’re subscribed — watch your inbox for the next issue.' },
    mailto: { tone: 'text-growth-600', text: 'Almost done — send the pre-filled email to confirm your subscription.' },
    error: { tone: 'text-rose-600', text: `Something went wrong. Please email ${SITE.email}.` },
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-line bg-white p-8 shadow-soft sm:p-10">
      <div aria-hidden="true" className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-grad-innovation opacity-[0.12] blur-2xl" />
      <div className="relative">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-grad-infinity text-white shadow-glow">
            <Send className="h-5 w-5" />
          </span>
          <p className="eyebrow text-infinity-600">Newsletter</p>
        </div>
        <h2 className="mt-6 text-3xl font-bold tracking-[-0.02em]">SANTech Insights</h2>
        <p className="mt-3 text-lg leading-relaxed text-slate-600">
          Weekly ideas on AI, cloud scale, leadership, and building diversified businesses.
        </p>

        <form onSubmit={onSubmit} noValidate className="mt-7">
          <label htmlFor={inputId} className="sr-only">
            Email address
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id={inputId}
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === 'invalid') setStatus('idle');
              }}
              placeholder="Enter your work email"
              aria-invalid={status === 'invalid'}
              aria-describedby={msgId}
              className={cx(
                'h-12 w-full flex-1 rounded-full border bg-cloud px-5 text-[15px] text-navy outline-none transition placeholder:text-slate-400 focus:border-infinity focus:bg-white focus:ring-4 focus:ring-infinity/15',
                status === 'invalid' ? 'border-rose-400' : 'border-line',
              )}
            />
            <button type="submit" disabled={status === 'loading'} className="btn-primary h-12 disabled:opacity-70">
              {status === 'loading' ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Subscribe
            </button>
          </div>
          <p id={msgId} role="status" aria-live="polite" className={cx('mt-3 min-h-[1.25rem] text-sm font-medium', messages[status]?.tone)}>
            {messages[status] && (
              <span className="inline-flex items-center gap-1.5">
                {(status === 'sent' || status === 'mailto') && <CircleCheck className="h-4 w-4" />}
                {messages[status].text}
              </span>
            )}
          </p>
        </form>

        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
          {['Practical insights', 'Templates & tools', 'New releases'].map((t) => (
            <li key={t} className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-growth" strokeWidth={2.5} /> {t}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Compact social icon row (footer). */
export function SocialLinks({ className = '' }) {
  const items = [
    { id: 'linkedin', label: 'LinkedIn', icon: LinkedInIcon },
    { id: 'youtube', label: 'YouTube', icon: YouTubeIcon },
    { id: 'instagram', label: 'Instagram', icon: InstagramIcon },
    { id: 'x', label: 'X', icon: XIcon },
    { id: 'github', label: 'GitHub', icon: GitHubIcon },
  ];
  return (
    <ul className={cx('flex gap-2', className)}>
      {items.map(({ id, label, icon: Icon }) => {
        const url = SITE.social[id];
        const cls =
          'grid h-10 w-10 place-items-center rounded-full border border-white/10 text-slate-300 transition hover:border-growth hover:bg-growth/10 hover:text-white';
        return (
          <li key={id}>
            {url ? (
              <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`SANTech Infinity on ${label}`} className={cls}>
                <Icon className="h-4 w-4" />
              </a>
            ) : (
              <span title={`${label} — coming soon`} aria-label={`${label} — coming soon`} className={cx(cls, 'cursor-default opacity-60')}>
                <Icon className="h-4 w-4" />
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
