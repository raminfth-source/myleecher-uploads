import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, CheckCircle2, Users } from 'lucide-react';
import { useLang } from '../lib/i18n';
import { useSite } from '../lib/site';
import { useApi } from '../lib/api';
import { useSeo } from '../lib/seo';
import { EmptyState } from '../components/ui';

export default function ServiceDetail() {
  const { slug } = useParams();
  const { t, l, pick, lang, isFa } = useLang();
  const { data: site } = useSite();
  const { data: service, loading, error } = useApi<any>(`/public/services/${slug}`);

  useSeo({
    title: service ? `${pick(service.title_en, service.title_fa)} — ${t('business.title')}` : t('common.loading'),
    description: service ? pick(service.description_en, service.description_fa) : '',
    image: service?.image_url,
    path: window.location.pathname,
  });

  if (loading) return <div className="container-page py-24 text-sm text-muted">{t('common.loading')}</div>;
  if (error || !service) {
    return (
      <div className="container-page py-24">
        <EmptyState title={t('common.noResults')} note={error || undefined} />
        <div className="mt-6 flex justify-center">
          <Link to={l('/business')} className="btn-ghost">{t('business.title')}</Link>
        </div>
      </div>
    );
  }

  const benefits = String(pick(service.benefits_en, service.benefits_fa) || '')
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean);

  const details = String(pick(service.details_en, service.details_fa) || '')
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div>
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div aria-hidden className="absolute inset-0">
          {service.image_url && <img src={service.image_url} alt="" className="h-full w-full object-cover opacity-25" />}
          <div className="absolute inset-0 bg-gradient-to-b from-midnight/85 via-midnight/92 to-midnight" />
        </div>
        <div className="container-page relative py-12 sm:py-16">
          <Link to={l('/business')} className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted transition hover:text-accent">
            <ArrowLeft className="h-3.5 w-3.5 flip-x" />
            {t('business.title')}
          </Link>
          <h1 className="mt-5 max-w-3xl text-[clamp(1.7rem,3.4vw,2.5rem)] font-bold leading-[1.2] tracking-[-0.02em] text-ink">
            {pick(service.title_en, service.title_fa)}
          </h1>
          <p className="mt-4 max-w-2xl text-[14.5px] leading-[1.85] text-muted">
            {pick(service.description_en, service.description_fa)}
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0">
            <div className="space-y-4">
              {details.map((paragraph, index) => (
                <p key={index} className="text-[15px] leading-[1.9] text-[#C7D5E6]">{paragraph}</p>
              ))}
            </div>

            {benefits.length > 0 && (
              <>
                <h2 className="mb-3 mt-10 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted/60">
                  {t('business.benefits')}
                </h2>
                <ul className="grid gap-2.5 sm:grid-cols-2">
                  {benefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-[13px] text-muted">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent/70" strokeWidth={1.8} />
                      {benefit}
                    </li>
                  ))}
                </ul>
              </>
            )}

            {pick(service.audience_en, service.audience_fa) && (
              <div className="card mt-10 p-5">
                <div className="mb-2 flex items-center gap-2">
                  <Users className="h-4 w-4 text-accent/80" strokeWidth={1.6} />
                  <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted/60">{t('business.audience')}</h2>
                </div>
                <p className="text-[13.5px] leading-relaxed text-muted">{pick(service.audience_en, service.audience_fa)}</p>
              </div>
            )}
          </div>

          <aside className="space-y-4">
            <div className="card p-5">
              <h2 className="text-[13px] font-semibold text-ink">{t('business.inquiry')}</h2>
              <p className="mt-2 text-[12px] leading-relaxed text-muted/70">
                {isFa
                  ? 'برای هماهنگی جلسهٔ نخست یا دریافت جزئیات بیشتر پیام بدهید.'
                  : 'Send a message to arrange an introductory session or request more detail.'}
              </p>
              <Link to={l('/contact')} className="btn-primary mt-4 w-full !py-2.5 text-[12.5px]">
                {t('cta.sendMessage')} <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <a href={`mailto:${site?.profile?.email || ''}`} className="mt-3 block text-center text-[11.5px] text-muted hover:text-accent">
                {site?.profile?.email}
              </a>
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-white/[0.015] p-4">
              <p className="text-[11px] leading-relaxed text-muted/60">
                {isFa
                  ? 'این صفحه برنامه‌های حرفه‌ای را معرفی می‌کند و شامل ادعای مدرک یا گواهی نیست. مدارک تأییدشده تنها در بخش رزومه فهرست می‌شوند.'
                  : 'This page describes professional programmes only. No certification is implied; verified credentials appear only in the CV section.'}
              </p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
