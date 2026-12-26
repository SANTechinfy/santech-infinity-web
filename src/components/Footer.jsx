import { useEffect, useState } from 'react';
import { Mail, MapPin, Phone, Clock, ArrowUpRight, Globe } from 'lucide-react';
import Link from './Link.jsx';
import { LogoLockup } from './Logo.jsx';
import { SocialLinks } from './Ecosystem.jsx';
import { VERTICALS } from '../data/verticals.js';
import { SITE } from '../data/site.js';

const COMPANY = [
  { label: 'Home', to: '/' },
  { label: 'Integrated Solutions', to: '/solutions' },
  { label: 'SANTech Insights', to: '/insights' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact Us', to: '/contact' },
];

const phoneHref = (p) => (p.replace(/\D/g, '').length >= 10 ? `tel:${p.replace(/[^+\d]/g, '')}` : undefined);

export default function Footer() {
  // Build year first (matches the pre-rendered HTML), then the visitor's current year.
  const [year, setYear] = useState(__BUILD_YEAR__);
  useEffect(() => setYear(new Date().getFullYear()), []);
  return (
    <footer className="relative overflow-hidden bg-navy text-slate-400">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-grad-innovation opacity-60" />
      <div aria-hidden="true" className="dot-grid mask-radial absolute inset-0 opacity-40" />

      <div className="container-site relative grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1.25fr] lg:gap-10">
        <div>
          <Link to="/" aria-label="SANTech Infinity — Home" className="inline-block rounded-lg">
            <LogoLockup onDark markClassName="h-8 w-auto" />
          </Link>
          <p className="mt-5 font-display text-[15px] font-semibold leading-snug text-white">{SITE.tagline}</p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed">{SITE.positioning}</p>
          <SocialLinks className="mt-6" />
        </div>

        <nav aria-labelledby="footer-verticals">
          <h2 id="footer-verticals" className="text-sm font-semibold uppercase tracking-[0.14em] text-white">
            Business Verticals
          </h2>
          <ul className="mt-5 space-y-3 text-sm">
            {VERTICALS.map((v) => (
              <li key={v.id}>
                <Link to={`/verticals/${v.id}`} className="group inline-flex items-center gap-2.5 transition hover:text-white">
                  <span className="h-1.5 w-1.5 rounded-full transition group-hover:scale-150" style={{ background: v.color }} />
                  {v.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="footer-company">
          <h2 id="footer-company" className="text-sm font-semibold uppercase tracking-[0.14em] text-white">
            Company
          </h2>
          <ul className="mt-5 space-y-3 text-sm">
            {COMPANY.map((c) => (
              <li key={c.label}>
                <Link to={c.to} className="transition hover:text-white">
                  {c.label}
                </Link>
              </li>
            ))}
            <li>
              <a href={`${import.meta.env.BASE_URL}brand/santech_infinity_final_stacked_dark.svg`} target="_blank" rel="noopener" className="inline-flex items-center gap-1 transition hover:text-white">
                Brand Assets <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-white">Contact</h2>
          <ul className="mt-5 space-y-4 text-sm">
            <li className="flex gap-3">
              <Globe className="mt-0.5 h-4 w-4 shrink-0 text-growth-400" />
              <a href={SITE.url} className="transition hover:text-white">
                {SITE.domain}
              </a>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-growth-400" />
              <a href={`mailto:${SITE.email}`} className="break-all transition hover:text-white">
                {SITE.email}
              </a>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-growth-400" />
              {phoneHref(SITE.phone) ? (
                <a href={phoneHref(SITE.phone)} className="transition hover:text-white">
                  {SITE.phone}
                </a>
              ) : (
                <span>{SITE.phone}</span>
              )}
            </li>
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-growth-400" />
              <span>{SITE.location}</span>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-growth-400" />
              <span>{SITE.hours}</span>
            </li>
          </ul>
          <Link
            to="/contact"
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-growth hover:bg-growth/10"
          >
            Start a conversation <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="container-site flex flex-col items-center justify-between gap-3 py-6 text-[13px] sm:flex-row">
          <p>© {year} SANTech Infinity. All rights reserved.</p>
          <p className="text-slate-500">
            <a href={SITE.url} className="transition hover:text-white">{SITE.domain}</a> · Many Businesses · One Vision · Infinite Possibilities
          </p>
        </div>
      </div>
    </footer>
  );
}
