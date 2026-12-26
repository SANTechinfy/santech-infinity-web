import { useEffect, useRef, useState } from 'react';
import { cx } from '../lib/utils.js';

/** Fades content up the first time it scrolls into view (disabled for reduced-motion users). */
export function Reveal({ as: Tag = 'div', delay = 0, className = '', children, ...rest }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) {
      setShown(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={cx(
        'motion-safe:transition-all motion-safe:duration-700 motion-safe:ease-out',
        shown ? 'translate-y-0 opacity-100' : 'motion-safe:translate-y-5 motion-safe:opacity-0',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export function SectionHeader({ eyebrow, title, subtitle, align = 'center', accent = '#14B8A6', onDark = false, id }) {
  const centered = align === 'center';
  return (
    <Reveal className={cx('max-w-2xl', centered && 'mx-auto text-center')}>
      {eyebrow && (
        <p className={cx('eyebrow mb-4', onDark ? 'text-growth-300' : 'text-growth-600')}>{eyebrow}</p>
      )}
      <h2
        id={id}
        className={cx(
          'text-3xl font-bold tracking-[-0.02em] sm:text-4xl',
          onDark ? 'text-white' : 'text-navy',
        )}
      >
        {title}
      </h2>
      <span
        aria-hidden="true"
        className={cx('mt-5 block h-1 w-12 rounded-full', centered && 'mx-auto')}
        style={{ background: accent }}
      />
      {subtitle && (
        <p className={cx('mt-5 text-lg leading-relaxed', onDark ? 'text-slate-300' : 'text-slate-600')}>{subtitle}</p>
      )}
    </Reveal>
  );
}
