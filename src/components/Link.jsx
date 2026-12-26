import { forwardRef } from 'react';
import { buildHref, handleLinkClick } from '../lib/router.js';

/** Router link. `to` is a route path; `query` adds ?key=value (e.g. { section: 'verticals' }). */
const Link = forwardRef(function Link({ to = '/', query, onClick, children, ...rest }, ref) {
  const href = buildHref(to, query);
  return (
    <a
      ref={ref}
      href={href}
      onClick={(e) => {
        onClick?.(e);
        handleLinkClick(e, href);
      }}
      {...rest}
    >
      {children}
    </a>
  );
});

export default Link;
