import { useEffect, useId, useState } from 'react';
import { Mail, MapPin, Phone, Clock, Send, Loader2, CircleCheck, ChevronDown, Globe } from 'lucide-react';
import { Reveal, SectionHeader } from '../components/Reveal.jsx';
import { PageHero } from '../components/Sections.jsx';
import { VERTICALS, VERTICAL_MAP } from '../data/verticals.js';
import { SITE } from '../data/site.js';
import { submitForm, isEmail } from '../lib/forms.js';
import { cx } from '../lib/utils.js';

const INTERESTS = [
  ...VERTICALS.map((v) => ({ value: v.id, label: v.name })),
  { value: 'integrated', label: 'Integrated / multi-vertical solution' },
  { value: 'partnership', label: 'Partnerships & alliances' },
  { value: 'careers', label: 'Careers' },
  { value: 'other', label: 'Something else' },
];

const FAQ = [
  { q: 'How quickly will you respond?', a: 'We aim to reply to every enquiry within two business days, with a named contact from the relevant vertical.' },
  { q: 'Can one engagement span several verticals?', a: 'Yes. Integrated solutions are a core strength — we assemble one accountable team across the verticals you need.' },
  { q: 'Do you work with startups and small businesses?', a: 'Absolutely. SANTech Consulting and SANTech Ventures run dedicated programs for founders and MSMEs.' },
  { q: 'Do you offer bulk and corporate pricing?', a: 'Yes — SANTech Commerce and PrintPack offer tiered pricing for bulk orders, corporate gifting and repeat programs.' },
];

const empty = { name: '', email: '', company: '', phone: '', interest: '', message: '' };

export default function ContactPage({ query = {} }) {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | loading | sent | mailto | error
  const uid = useId();

  useEffect(() => {
    const interest = INTERESTS.some((i) => i.value === query.interest) ? query.interest : '';
    const message = query.topic
      ? `Hi SANTech team — I'd like to learn more about "${query.topic}"${VERTICAL_MAP[interest] ? ` from ${VERTICAL_MAP[interest].name}` : ''}.`
      : '';
    setForm((f) => ({ ...f, interest: interest || f.interest, message: message || f.message }));
  }, [query.interest, query.topic]);

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const validate = () => {
    const er = {};
    if (!form.name.trim()) er.name = 'Please tell us your name.';
    if (!isEmail(form.email)) er.email = 'Please enter a valid email address.';
    if (!form.interest) er.interest = 'Please choose an area of interest.';
    if (form.message.trim().length < 10) er.message = 'Please add a few words about your needs (10+ characters).';
    return er;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) {
      document.getElementById(`${uid}-${Object.keys(er)[0]}`)?.focus();
      return;
    }
    setStatus('loading');
    const interestLabel = INTERESTS.find((i) => i.value === form.interest)?.label;
    try {
      const result = await submitForm({
        subject: `Website enquiry — ${interestLabel}`,
        fields: {
          Name: form.name,
          Email: form.email,
          Company: form.company,
          Phone: form.phone,
          Interest: interestLabel,
          Message: form.message,
        },
      });
      setStatus(result);
    } catch {
      setStatus('error');
    }
  };

  const field = (key) => ({
    id: `${uid}-${key}`,
    value: form[key],
    onChange: set(key),
    'aria-invalid': Boolean(errors[key]),
    'aria-describedby': errors[key] ? `${uid}-${key}-err` : undefined,
    className: cx(
      'w-full rounded-xl border bg-white px-4 text-[15px] text-navy outline-none transition placeholder:text-slate-400 focus:border-infinity focus:ring-4 focus:ring-infinity/15',
      errors[key] ? 'border-rose-400' : 'border-line',
    ),
  });

  const Err = ({ k }) =>
    errors[k] ? (
      <p id={`${uid}-${k}-err`} className="mt-1.5 text-sm font-medium text-rose-600">
        {errors[k]}
      </p>
    ) : null;

  const done = status === 'sent' || status === 'mailto';

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Contact' }]}
        eyebrow="Contact us"
        title="Let’s build what’s next."
        subtitle="Tell us about your goals — a project, a partnership or a product enquiry. The right SANTech team will get back to you."
      />

      <section className="bg-cloud py-16 sm:py-20">
        <div className="container-site grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <Reveal className="card p-6 shadow-soft sm:p-10">
            {done ? (
              <div className="py-10 text-center" role="status" aria-live="polite">
                <CircleCheck className="mx-auto h-14 w-14 text-growth" />
                <h2 className="mt-5 text-2xl font-bold">Thank you, {form.name.split(' ')[0]}!</h2>
                <p className="mx-auto mt-3 max-w-md text-slate-600">
                  {status === 'sent'
                    ? 'Your message has been received. We’ll be in touch shortly.'
                    : `Your email app should now be open with your message ready to send. If it didn’t open, write to us at ${SITE.email}.`}
                </p>
                <button type="button" onClick={() => { setForm(empty); setStatus('idle'); }} className="btn-outline mt-8">
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate aria-labelledby={`${uid}-title`}>
                <h2 id={`${uid}-title`} className="text-2xl font-bold">
                  Send us a message
                </h2>
                <p className="mt-2 text-sm text-slate-500">Fields marked * are required.</p>

                <div className="mt-8 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`${uid}-name`} className="mb-1.5 block text-sm font-semibold text-navy">Full name *</label>
                    <input {...field('name')} autoComplete="name" className={cx(field('name').className, 'h-12')} />
                    <Err k="name" />
                  </div>
                  <div>
                    <label htmlFor={`${uid}-email`} className="mb-1.5 block text-sm font-semibold text-navy">Work email *</label>
                    <input {...field('email')} type="email" autoComplete="email" className={cx(field('email').className, 'h-12')} />
                    <Err k="email" />
                  </div>
                  <div>
                    <label htmlFor={`${uid}-company`} className="mb-1.5 block text-sm font-semibold text-navy">Company</label>
                    <input {...field('company')} autoComplete="organization" className={cx(field('company').className, 'h-12')} />
                  </div>
                  <div>
                    <label htmlFor={`${uid}-phone`} className="mb-1.5 block text-sm font-semibold text-navy">Phone</label>
                    <input {...field('phone')} type="tel" autoComplete="tel" className={cx(field('phone').className, 'h-12')} />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor={`${uid}-interest`} className="mb-1.5 block text-sm font-semibold text-navy">Area of interest *</label>
                    <div className="relative">
                      <select {...field('interest')} className={cx(field('interest').className, 'h-12 appearance-none pr-10')}>
                        <option value="">Select a vertical or topic…</option>
                        {INTERESTS.map((i) => (
                          <option key={i.value} value={i.value}>{i.label}</option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    </div>
                    <Err k="interest" />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor={`${uid}-message`} className="mb-1.5 block text-sm font-semibold text-navy">How can we help? *</label>
                    <textarea {...field('message')} rows={5} className={cx(field('message').className, 'py-3')} />
                    <Err k="message" />
                  </div>
                </div>

                <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-slate-500">We use your details only to respond to this enquiry.</p>
                  <button type="submit" disabled={status === 'loading'} className="btn-primary disabled:opacity-70">
                    {status === 'loading' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    Send message
                  </button>
                </div>
                {status === 'error' && (
                  <p role="alert" className="mt-4 text-sm font-medium text-rose-600">
                    Something went wrong. Please email us directly at {SITE.email}.
                  </p>
                )}
              </form>
            )}
          </Reveal>

          <div className="space-y-5">
            <Reveal delay={100} className="overflow-hidden rounded-2xl bg-navy p-7 text-white">
              <h2 className="text-lg font-semibold text-white">Contact details</h2>
              <ul className="mt-6 space-y-5 text-sm">
                {[
                  { icon: Mail, label: 'Email', value: SITE.email, href: `mailto:${SITE.email}` },
                  { icon: Globe, label: 'Website', value: SITE.domain, href: SITE.url },
                  { icon: Phone, label: 'Phone', value: SITE.phone },
                  { icon: MapPin, label: 'Location', value: SITE.location },
                  { icon: Clock, label: 'Hours', value: SITE.hours },
                ].map(({ icon: Icon, label, value, href }) => (
                  <li key={label} className="flex gap-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-growth-300">
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <span>
                      <span className="block text-xs uppercase tracking-[0.14em] text-slate-400">{label}</span>
                      {href ? (
                        <a href={href} className="mt-0.5 block break-all font-semibold text-white hover:text-growth-300">{value}</a>
                      ) : (
                        <span className="mt-0.5 block font-semibold text-white">{value}</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={180} className="card p-7">
              <SectionHeader align="left" title="Common questions" accent="#0084FF" />
              <div className="mt-6 divide-y divide-line">
                {FAQ.map((f) => (
                  <details key={f.q} className="group py-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-navy [&::-webkit-details-marker]:hidden">
                      {f.q}
                      <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
                    </summary>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{f.a}</p>
                  </details>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
