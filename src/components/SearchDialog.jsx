import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Search, CornerDownLeft, FileText, LayoutGrid, Newspaper, Info, Mail, Sparkles } from 'lucide-react';
import { VERTICALS } from '../data/verticals.js';
import { SOLUTIONS, INSIGHTS } from '../data/site.js';
import { navigate } from '../lib/router.js';
import { cx, rgba } from '../lib/utils.js';

const PAGES = [
  { title: 'Integrated Solutions', subtitle: 'Cross-vertical offerings', to: '/solutions', icon: LayoutGrid },
  { title: 'SANTech Insights', subtitle: 'Articles, videos & newsletter', to: '/insights', icon: Newspaper },
  { title: 'About SANTech Infinity', subtitle: 'Mission, values & our mark', to: '/about', icon: Info },
  { title: 'Contact Us', subtitle: 'Start a conversation', to: '/contact', icon: Mail },
];

const GROUP_ORDER = ['Verticals', 'Offerings', 'Solutions', 'Insights', 'Pages'];

function buildIndex() {
  const items = [];
  VERTICALS.forEach((v) => {
    items.push({ group: 'Verticals', title: v.name, subtitle: v.summary, to: `/verticals/${v.id}`, icon: v.icon, color: v.color, terms: v.keywords.join(' ') });
    v.offerings.forEach((o) =>
      items.push({ group: 'Offerings', title: o.title, subtitle: v.name, to: `/verticals/${v.id}`, query: { section: 'offerings' }, icon: o.icon, color: v.color, terms: `${o.desc} ${o.features.join(' ')}` }),
    );
  });
  SOLUTIONS.forEach((s) =>
    items.push({ group: 'Solutions', title: s.title, subtitle: s.summary, to: '/solutions', icon: s.icon, color: '#0084FF', terms: s.includes.join(' ') }),
  );
  INSIGHTS.forEach((a) =>
    items.push({ group: 'Insights', title: a.title, subtitle: `${a.topic} · ${a.read}`, to: '/insights', icon: FileText, color: '#14B8A6', terms: a.excerpt }),
  );
  PAGES.forEach((p) => items.push({ group: 'Pages', ...p, color: '#070B14', terms: '' }));
  return items;
}

export default function SearchDialog({ open, onClose }) {
  const index = useMemo(buildIndex, []);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const listId = useId();

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return index.filter((i) => i.group === 'Verticals' || i.group === 'Pages');
    const words = term.split(/\s+/);
    return index
      .map((item) => {
        const hay = `${item.title} ${item.subtitle} ${item.terms}`.toLowerCase();
        if (!words.every((w) => hay.includes(w))) return null;
        const score = item.title.toLowerCase().includes(term) ? 0 : 1;
        return { item, score };
      })
      .filter(Boolean)
      .sort((a, b) => GROUP_ORDER.indexOf(a.item.group) - GROUP_ORDER.indexOf(b.item.group) || a.score - b.score)
      .slice(0, 12)
      .map((r) => r.item);
  }, [q, index]);

  useEffect(() => setActive(0), [q]);

  useEffect(() => {
    if (!open) return undefined;
    setQ('');
    const prev = document.activeElement;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      document.body.style.overflow = '';
      prev?.focus?.();
    };
  }, [open]);

  const go = (item) => {
    onClose();
    navigate(item.to, item.query);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Enter' && results[active]) {
      e.preventDefault();
      go(results[active]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'Tab') {
      e.preventDefault();
    }
  };

  useEffect(() => {
    document.getElementById(`${listId}-opt-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active, listId]);

  if (!open) return null;

  let lastGroup = null;
  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh]" role="presentation">
      <div className="absolute inset-0 bg-navy/70 backdrop-blur-sm motion-safe:animate-fade-up" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search SANTech Infinity"
        className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-white shadow-lift motion-safe:animate-fade-up"
      >
        <div className="flex items-center gap-3 border-b border-line px-5">
          <Search className="h-5 w-5 shrink-0 text-slate-400" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search verticals, offerings, insights…"
            className="h-14 w-full bg-transparent text-[15px] text-navy outline-none placeholder:text-slate-400"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={results[active] ? `${listId}-opt-${active}` : undefined}
            aria-autocomplete="list"
          />
          <kbd className="hidden rounded-md border border-line px-2 py-0.5 text-[11px] font-semibold text-slate-400 sm:block">ESC</kbd>
        </div>

        <ul id={listId} role="listbox" aria-label="Search results" className="max-h-[52vh] overflow-y-auto p-2">
          {results.length === 0 && (
            <li className="px-4 py-10 text-center text-sm text-slate-500">
              <Sparkles className="mx-auto mb-3 h-6 w-6 text-slate-300" />
              No results for “{q}”. Try “AI agents”, “packaging” or “cloud”.
            </li>
          )}
          {results.map((item, i) => {
            const Icon = item.icon;
            const header = item.group !== lastGroup ? item.group : null;
            lastGroup = item.group;
            return (
              <li key={`${item.group}-${item.title}-${i}`} role="none">
                {header && (
                  <p className="px-3 pb-1 pt-3 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400" aria-hidden="true">
                    {header}
                  </p>
                )}
                <div
                  id={`${listId}-opt-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseMove={() => setActive(i)}
                  onClick={() => go(item)}
                  className={cx(
                    'flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 transition-colors',
                    i === active ? 'bg-slate-100' : 'hover:bg-slate-50',
                  )}
                >
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg"
                    style={{ background: rgba(item.color, 0.12), color: item.color }}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-navy">{item.title}</span>
                    <span className="block truncate text-[13px] text-slate-500">{item.subtitle}</span>
                  </span>
                  {i === active && <CornerDownLeft className="h-4 w-4 shrink-0 text-slate-400" />}
                </div>
              </li>
            );
          })}
        </ul>
        <div className="flex items-center gap-4 border-t border-line bg-slate-50 px-5 py-2.5 text-[12px] text-slate-500">
          <span>
            <kbd className="font-semibold">↑↓</kbd> to navigate
          </span>
          <span>
            <kbd className="font-semibold">Enter</kbd> to open
          </span>
          <span className="ml-auto hidden sm:inline">
            <kbd className="font-semibold">Ctrl</kbd> + <kbd className="font-semibold">K</kbd> anytime
          </span>
        </div>
      </div>
    </div>
  );
}
