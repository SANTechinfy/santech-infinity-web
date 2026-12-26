import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, Search, X, ArrowRight, Mail, LayoutGrid } from 'lucide-react';
import Link from './Link.jsx';
import { LogoLockup } from './Logo.jsx';
import { VERTICALS } from '../data/verticals.js';
import { SITE } from '../data/site.js';
import { cx, rgba } from '../lib/utils.js';
import { onRouteChange } from '../lib/router.js';

const NAV = [
  { label: 'Home', to: '/' },
  { label: 'Verticals', menu: true },
  { label: 'Solutions', to: '/solutions' },
  { label: 'Insights', to: '/insights' },
  { label: 'About', to: '/about' },
];

function isActive(item, path) {
  if (item.menu) return path.startsWith('/verticals');
  if (item.to === '/') return path === '/';
  return path.startsWith(item.to);
}

export default function Navbar({ route, onOpenSearch }) {
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setDrawerOpen(false), [route.path, route.query.section]);

  const onDark = !scrolled;

  return (
    <>
      <header
        className={cx(
          'fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-300',
          scrolled
            ? 'border-line bg-white/90 shadow-[0_8px_30px_-20px_rgba(7,11,20,.35)] backdrop-blur-xl'
            : 'border-white/10 bg-navy/20 backdrop-blur-[2px]',
        )}
      >
        <nav aria-label="Primary" className="container-site flex h-[72px] items-center justify-between gap-4">
          <Link to="/" aria-label="SANTech Infinity — Home" className="shrink-0 rounded-lg">
            <LogoLockup onDark={onDark} />
          </Link>

          <ul className="hidden items-center gap-1 lg:flex">
            {NAV.map((item) => (
              <li key={item.label} className={item.menu ? 'relative' : undefined}>
                {item.menu ? (
                  <VerticalsMenu onDark={onDark} active={isActive(item, route.path)} />
                ) : (
                  <Link
                    to={item.to}
                    aria-current={isActive(item, route.path) ? 'page' : undefined}
                    className={navLinkClass(onDark, isActive(item, route.path))}
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search the site (Ctrl+K)"
              className={cx(
                'grid h-10 w-10 place-items-center rounded-full transition',
                onDark ? 'text-white/85 hover:bg-white/10 hover:text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-navy',
              )}
            >
              <Search className="h-[18px] w-[18px]" />
            </button>
            <Link
              to="/contact"
              className="hidden rounded-full bg-infinity px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition duration-200 hover:bg-growth sm:inline-flex"
            >
              Contact Us
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              aria-controls="mobile-drawer"
              className={cx(
                'grid h-10 w-10 place-items-center rounded-full transition lg:hidden',
                onDark ? 'text-white hover:bg-white/10' : 'text-navy hover:bg-slate-100',
              )}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </nav>
      </header>
      <MobileDrawer open={drawerOpen} onClose={closeDrawer} route={route} />
    </>
  );
}

function navLinkClass(onDark, active) {
  return cx(
    'relative inline-flex items-center gap-1 rounded-full px-4 py-2 text-[15px] font-medium transition-colors',
    "after:absolute after:inset-x-4 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-growth after:transition-transform after:duration-300 after:content-['']",
    active ? 'after:scale-x-100' : 'after:scale-x-0',
    onDark
      ? active
        ? 'text-white'
        : 'text-white/75 hover:text-white'
      : active
        ? 'text-navy'
        : 'text-slate-600 hover:text-navy',
  );
}

/* ───────────────────── Verticals dropdown (mega menu) ───────────────────── */

function VerticalsMenu({ onDark, active }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const btnRef = useRef(null);
  const panelRef = useRef(null);
  const closeTimer = useRef();

  const items = () => Array.from(panelRef.current?.querySelectorAll('[data-menu-item]') ?? []);
  const focusItem = (index) => {
    const list = items();
    if (list.length) list[(index + list.length) % list.length].focus();
  };

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  useEffect(() => {
    const close = () => setOpen(false);
    return onRouteChange(close);
  }, []);

  const onButtonKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      requestAnimationFrame(() => focusItem(0));
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const onPanelKeyDown = (e) => {
    const list = items();
    const i = list.indexOf(document.activeElement);
    const keys = {
      ArrowDown: () => focusItem(i + 1),
      ArrowUp: () => focusItem(i - 1),
      Home: () => focusItem(0),
      End: () => focusItem(list.length - 1),
      Escape: () => {
        setOpen(false);
        btnRef.current?.focus();
      },
    };
    if (keys[e.key]) {
      e.preventDefault();
      keys[e.key]();
    }
  };

  return (
    <div
      ref={wrapRef}
      onMouseEnter={() => {
        clearTimeout(closeTimer.current);
        setOpen(true);
      }}
      onMouseLeave={() => {
        closeTimer.current = setTimeout(() => setOpen(false), 160);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={btnRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls="verticals-menu"
        onKeyDown={onButtonKeyDown}
        onClick={(e) => {
          // Keyboard activation toggles and moves focus into the menu; mouse clicks just open it.
          if (e.detail === 0) {
            setOpen((o) => !o);
            if (!open) requestAnimationFrame(() => focusItem(0));
          } else {
            setOpen(true);
          }
        }}
        className={navLinkClass(onDark, active)}
      >
        Verticals
        <ChevronDown className={cx('h-4 w-4 transition-transform duration-200', open && 'rotate-180')} />
      </button>

      <div
        id="verticals-menu"
        ref={panelRef}
        onKeyDown={onPanelKeyDown}
        className={cx(
          'absolute left-1/2 top-full z-50 w-[680px] -translate-x-1/2 pt-3 transition duration-200',
          open ? 'visible translate-y-0 opacity-100' : 'pointer-events-none invisible -translate-y-1 opacity-0',
        )}
      >
        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-lift">
          <ul className="grid grid-cols-2 gap-1 p-3">
            {VERTICALS.map((v) => {
              const Icon = v.icon;
              return (
                <li key={v.id}>
                  <Link
                    data-menu-item
                    to={`/verticals/${v.id}`}
                    className="group flex items-start gap-3 rounded-xl p-3 outline-offset-0 transition hover:bg-slate-50 focus-visible:bg-slate-50"
                  >
                    <span
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl transition group-hover:scale-105"
                      style={{ background: rgba(v.color, 0.12), color: v.color }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-sm font-semibold text-navy">{v.name}</span>
                      <span className="mt-0.5 block text-[13px] leading-snug text-slate-500">{v.summary}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                data-menu-item
                to="/solutions"
                className="group flex h-full items-start gap-3 rounded-xl bg-navy p-3 text-white transition hover:bg-navy-800"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-grad-innovation">
                  <LayoutGrid className="h-5 w-5" />
                </span>
                <span>
                  <span className="block font-display text-sm font-semibold">Integrated Solutions</span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-slate-300">
                    Cross-vertical offerings that combine our strengths.
                  </span>
                </span>
              </Link>
            </li>
          </ul>
          <div className="flex items-center justify-between border-t border-line bg-slate-50 px-6 py-3 text-sm">
            <span className="text-slate-500">One group. Seven growth engines.</span>
            <Link
              data-menu-item
              to="/"
              query={{ section: 'verticals' }}
              className="inline-flex items-center gap-1 font-semibold text-infinity-600 hover:text-growth-600"
            >
              View all verticals <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────── Mobile slide-over drawer ───────────────────── */

function MobileDrawer({ open, onClose, route }) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const previouslyFocused = document.activeElement;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => panelRef.current?.querySelector('button')?.focus());

    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab') return;
      const focusable = panelRef.current?.querySelectorAll('a[href], button:not([disabled])');
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
      previouslyFocused?.focus?.();
    };
  }, [open, onClose]);

  return (
    <div
      className={cx('fixed inset-0 z-[60] lg:hidden', open ? 'visible' : 'invisible transition-[visibility] duration-300')}
      aria-hidden={!open}
    >
      <div
        className={cx('absolute inset-0 bg-navy/70 backdrop-blur-sm transition-opacity duration-300', open ? 'opacity-100' : 'opacity-0')}
        onClick={onClose}
      />
      <div
        id="mobile-drawer"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        className={cx(
          'absolute inset-y-0 right-0 flex h-full w-full max-w-sm flex-col bg-navy text-white shadow-2xl transition-transform duration-300 ease-out',
          open ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-5">
          <LogoLockup onDark />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="grid h-10 w-10 place-items-center rounded-full text-white hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          <ul className="space-y-1">
            {NAV.filter((n) => !n.menu).map((item) => (
              <li key={item.label}>
                <Link
                  to={item.to}
                  onClick={onClose}
                  aria-current={isActive(item, route.path) ? 'page' : undefined}
                  className={cx(
                    'flex items-center justify-between rounded-xl px-4 py-2.5 font-display text-[17px] font-semibold transition',
                    isActive(item, route.path) ? 'bg-white/10 text-white' : 'text-white/80 hover:bg-white/5 hover:text-white',
                  )}
                >
                  {item.label}
                  <ArrowRight className="h-4 w-4 opacity-50" />
                </Link>
              </li>
            ))}
          </ul>

          <p className="eyebrow mt-6 px-4 text-growth-300">Business Verticals</p>
          <ul className="mt-2 space-y-0.5">
            {VERTICALS.map((v) => {
              const Icon = v.icon;
              const current = route.path === `/verticals/${v.id}`;
              return (
                <li key={v.id}>
                  <Link
                    to={`/verticals/${v.id}`}
                    onClick={onClose}
                    aria-current={current ? 'page' : undefined}
                    className={cx(
                      'flex items-center gap-3 rounded-xl px-4 py-2 text-[15px] font-medium transition',
                      current ? 'bg-white/10 text-white' : 'text-white/80 hover:bg-white/5 hover:text-white',
                    )}
                  >
                    <span
                      className="grid h-8 w-8 place-items-center rounded-lg"
                      style={{ background: rgba(v.color, 0.18), color: v.light }}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    {v.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="border-t border-white/10 p-5">
          <Link to="/contact" onClick={onClose} className="btn-primary w-full">
            Contact Us
          </Link>
          <a
            href={`mailto:${SITE.email}`}
            className="mt-4 flex items-center justify-center gap-2 text-sm text-slate-400 hover:text-white"
          >
            <Mail className="h-4 w-4" /> {SITE.email}
          </a>
        </div>
      </div>
    </div>
  );
}
