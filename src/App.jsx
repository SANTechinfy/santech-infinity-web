import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import SearchDialog from './components/SearchDialog.jsx';
import Home from './pages/Home.jsx';
import VerticalPage from './pages/VerticalPage.jsx';
import SolutionsPage from './pages/SolutionsPage.jsx';
import InsightsPage from './pages/InsightsPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import NotFound from './pages/NotFound.jsx';
import { useRoute, scrollToSection } from './lib/router.js';
import { VERTICAL_MAP } from './data/verticals.js';
import { SITE } from './data/site.js';

export function resolve(route) {
  const { path, query } = route;
  if (path === '/' || path === '') return { page: <Home />, title: `${SITE.name} — ${SITE.tagline}` };
  const vMatch = path.match(/^\/verticals\/([\w-]+)\/?$/);
  if (vMatch) {
    const v = VERTICAL_MAP[vMatch[1]];
    return { page: <VerticalPage id={vMatch[1]} />, title: v ? `${v.name} — ${v.summary}` : 'Not found — SANTech Infinity' };
  }
  const pages = {
    '/solutions': [<SolutionsPage key="s" />, 'Integrated Solutions'],
    '/insights': [<InsightsPage key="i" />, 'SANTech Insights'],
    '/about': [<AboutPage key="a" />, 'About Us'],
    '/contact': [<ContactPage key="c" query={query} />, 'Contact Us'],
  };
  const match = pages[path.replace(/\/$/, '')];
  if (match) return { page: match[0], title: `${match[1]} — ${SITE.name}` };
  return { page: <NotFound />, title: `Page not found — ${SITE.name}` };
}

export default function App() {
  const route = useRoute();
  const [searchOpen, setSearchOpen] = useState(false);
  const openSearch = useCallback(() => setSearchOpen(true), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const { page, title } = resolve(route);

  useEffect(() => {
    document.title = title;
  }, [title]);

  // New page → jump to top. Section links → smooth-scroll once the page has rendered.
  useLayoutEffect(() => {
    if (!route.query.section) window.scrollTo(0, 0);
  }, [route.path]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!route.query.section) return undefined;
    const t = setTimeout(() => scrollToSection(route.query.section), 60);
    return () => clearTimeout(t);
  }, [route.path, route.query.section]);

  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((o) => !o);
      } else if (e.key === '/' && !typing && !searchOpen) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen]);

  return (
    <>
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
        className="sr-only z-[80] rounded-full bg-infinity px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Navbar route={route} onOpenSearch={openSearch} />
      <main id="main" tabIndex={-1} key={route.path} className="outline-none motion-safe:animate-fade-up">
        {page}
      </main>
      <Footer />
      <SearchDialog open={searchOpen} onClose={closeSearch} />
    </>
  );
}
