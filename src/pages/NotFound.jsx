import { ArrowRight } from 'lucide-react';
import Link from '../components/Link.jsx';
import { LogoMark } from '../components/Logo.jsx';

export default function NotFound() {
  return (
    <section className="relative grid min-h-[80vh] place-items-center overflow-hidden bg-navy px-5 pt-24 text-center text-white">
      <div aria-hidden="true" className="dot-grid mask-radial absolute inset-0" />
      <div className="relative">
        <LogoMark onDark className="mx-auto w-40 opacity-90" />
        <p className="eyebrow mt-8 text-growth-300">404 · Page not found</p>
        <h1 className="mt-4 text-4xl font-bold text-white sm:text-5xl">This path leads to infinity.</h1>
        <p className="mx-auto mt-4 max-w-md text-slate-300">The page you’re looking for doesn’t exist or has moved. Let’s get you back on track.</p>
        <Link to="/" className="btn-primary mt-8">
          Back to home <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
