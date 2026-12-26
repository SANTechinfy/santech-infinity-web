import { SITE } from '../data/site.js';

/**
 * Sends form data to SITE.formEndpoint (e.g. Formspree) when configured;
 * otherwise opens the visitor's email app with a pre-filled message.
 * Returns 'sent' | 'mailto'.
 */
export async function submitForm({ subject, fields }) {
  if (SITE.formEndpoint) {
    const res = await fetch(SITE.formEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ _subject: subject, ...fields }),
    });
    if (!res.ok) throw new Error(`Form endpoint responded ${res.status}`);
    return 'sent';
  }
  const body = Object.entries(fields)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n');
  window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return 'mailto';
}

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
