import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Loader2, Mail, MapPin, Send } from 'lucide-react';
import { useLang } from '../lib/i18n';
import { useSite } from '../lib/site';
import { useSeo } from '../lib/seo';
import { SocialRow } from '../components/Footer';
import { cn } from '../components/ui';

const CATEGORIES = ['collaboration', 'research', 'academic', 'education', 'coaching', 'speaking', 'general'];

export default function Contact() {
  const { t, l, pick, lang, isFa } = useLang();
  const { data } = useSite();
  const profile = data?.profile;
  const settings = data?.settings || {};

  useSeo({
    title: `${t('contact.title')} — ${pick(profile?.full_name_en, profile?.full_name_fa) || 'Ramin Fathian'}`,
    description: t('contact.intro'),
    image: settings.og_image,
    path: lang === 'fa' ? '/fa/contact' : '/contact',
  });

  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    category: 'collaboration',
    message: '',
    website: '',
  });
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');

  const update = (key: string, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setStatus('error');
      setError(t('contact.required'));
      return;
    }
    setStatus('sending');
    try {
      const response = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload?.error || t('contact.error'));
      setStatus('success');
      setForm({ name: '', email: '', subject: '', category: 'collaboration', message: '', website: '' });
    } catch (submitError: any) {
      setStatus('error');
      setError(submitError?.message || t('contact.error'));
    }
  };

  return (
    <div>
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div aria-hidden className="absolute inset-0">
          <img src="/images/neural-texture.jpg" alt="" className="h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-b from-midnight/85 via-midnight/92 to-midnight" />
        </div>
        <div className="container-page relative py-14 sm:py-16">
          <span className="label">{t('contact.title')}</span>
          <h1 className="h1 mt-4 max-w-3xl text-ink">{t('contact.heading')}</h1>
          <p className="mt-4 max-w-2xl text-[14.5px] leading-[1.85] text-muted">{t('contact.intro')}</p>
        </div>
      </section>

      <section className="section">
        <div className="container-page grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="card p-6 sm:p-8">
            {status === 'success' ? (
              <div className="flex flex-col items-start gap-4 py-6">
                <span className="grid h-11 w-11 place-items-center rounded-full border border-emerald-400/30 bg-emerald-400/10 text-emerald-300">
                  <CheckCircle2 className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <div>
                  <h2 className="text-[17px] font-semibold text-ink">{isFa ? 'پیام ارسال شد' : 'Message sent'}</h2>
                  <p className="mt-2 max-w-md text-[13.5px] leading-relaxed text-muted">{t('contact.success')}</p>
                </div>
                <button type="button" onClick={() => setStatus('idle')} className="btn-ghost">
                  {isFa ? 'ارسال پیام دیگر' : 'Send another message'}
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className="field-label">{t('contact.name')} *</label>
                    <input
                      id="name"
                      value={form.name}
                      onChange={(event) => update('name', event.target.value)}
                      className="field"
                      autoComplete="name"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="field-label">{t('contact.email')} *</label>
                    <input
                      id="email"
                      type="email"
                      value={form.email}
                      onChange={(event) => update('email', event.target.value)}
                      className="field"
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="category" className="field-label">{t('contact.category')}</label>
                    <select
                      id="category"
                      value={form.category}
                      onChange={(event) => update('category', event.target.value)}
                      className="field"
                    >
                      {CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {t(`contact.cat.${category}`)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="subject" className="field-label">{t('contact.subject')}</label>
                    <input
                      id="subject"
                      value={form.subject}
                      onChange={(event) => update('subject', event.target.value)}
                      className="field"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="message" className="field-label">{t('contact.message')} *</label>
                  <textarea
                    id="message"
                    value={form.message}
                    onChange={(event) => update('message', event.target.value)}
                    rows={6}
                    className="field resize-y"
                    required
                  />
                </div>

                {/* honeypot */}
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(event) => update('website', event.target.value)}
                  className="hidden"
                  aria-hidden="true"
                />

                {status === 'error' && error && (
                  <p className="rounded-lg border border-red-400/25 bg-red-400/[0.07] px-3 py-2 text-[12.5px] text-red-200">
                    {error}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button type="submit" disabled={status === 'sending'} className="btn-primary !px-6 !py-2.5">
                    {status === 'sending' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> {t('contact.sending')}
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" /> {t('contact.send')}
                      </>
                    )}
                  </button>
                  <p className="text-[11px] text-muted/60">
                    {isFa
                      ? 'اطلاعات شما تنها برای پاسخ به همین پیام استفاده می‌شود.'
                      : 'Your details are used only to reply to this message.'}
                  </p>
                </div>
              </form>
            )}
          </div>

          <div className="space-y-4">
            <div className="card p-6">
              <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted/60">{t('contact.connect')}</h2>
              <a
                href={`mailto:${profile?.email || ''}`}
                className="flex items-center gap-3 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-3 transition hover:border-accent/40"
              >
                <span className="grid h-8 w-8 place-items-center rounded-lg border border-accent/25 bg-accent/[0.08] text-accent">
                  <Mail className="h-4 w-4" strokeWidth={1.6} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[10.5px] uppercase tracking-[0.14em] text-muted/50">{t('contact.emailDirect')}</span>
                  <span className="block truncate text-[12.5px] text-ink">{profile?.email}</span>
                </span>
              </a>

              <p className="mt-3 flex items-center gap-2 text-[11.5px] text-muted/60">
                <MapPin className="h-3.5 w-3.5" strokeWidth={1.6} />
                {pick(profile?.location_en, profile?.location_fa)}
              </p>

              <div className="mt-4 border-t border-white/[0.07] pt-4">
                <SocialRow />
              </div>
            </div>

            <div className="card p-6">
              <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted/60">
                {isFa ? 'موضوع‌های قابل طرح' : 'What you can write about'}
              </h2>
              <ul className="grid gap-2">
                {CATEGORIES.map((category) => (
                  <li key={category} className="flex items-center gap-2 text-[12.5px] text-muted">
                    <span className="h-1 w-1 rounded-full bg-accent/70" />
                    {t(`contact.cat.${category}`)}
                  </li>
                ))}
              </ul>
            </div>

            <div className={cn('rounded-xl border border-white/[0.07] bg-white/[0.015] p-4')}>
              <p className="text-[11px] leading-relaxed text-muted/60">
                {isFa
                  ? 'این فرم برای درخواست‌های حرفه‌ای و دانشگاهی است. برای موارد اورژانسی پزشکی با مراکز درمانی تماس بگیرید.'
                  : 'This form is for professional and academic enquiries. For medical emergencies, contact emergency services.'}
              </p>
              <Link to={l('/publications')} className="mt-3 inline-flex text-[12px] font-medium text-accent hover:underline">
                {t('pub.title')} →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
