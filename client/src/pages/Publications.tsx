import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, Filter, Search } from 'lucide-react';
import { useLang } from '../lib/i18n';
import { useSite } from '../lib/site';
import { useApi } from '../lib/api';
import { useSeo } from '../lib/seo';
import { PublicationCard } from '../components/cards';
import { EmptyState, Reveal, cn } from '../components/ui';

function Metric({ label, value, formatNumber }: { label: string; value: any; formatNumber: (v: any) => string }) {
  const numeric = Number(value);
  return (
    <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-4 text-center">
      <p className="text-[1.55rem] font-bold leading-none text-ink">
        {Number.isFinite(numeric) && numeric > 0 ? formatNumber(numeric) : '—'}
      </p>
      <p className="mt-2 text-[10.5px] uppercase tracking-[0.14em] text-muted/60">{label}</p>
    </div>
  );
}

export default function Publications() {
  const { t, l, pick, lang, isFa, formatNumber } = useLang();
  const { data: site } = useSite();
  const metrics = site?.metrics;
  const [query, setQuery] = useState('');
  const [year, setYear] = useState('');
  const [type, setType] = useState('');
  const [sort, setSort] = useState('newest');

  const params = new URLSearchParams();
  if (query.trim()) params.set('q', query.trim());
  if (year) params.set('year', year);
  if (type) params.set('type', type);
  params.set('sort', sort);
  const { data, loading } = useApi<any>(`/public/publications?${params.toString()}`);

  const settings = site?.settings || {};

  useSeo({
    title: `${t('pub.title')} — ${pick(site?.profile?.full_name_en, site?.profile?.full_name_fa) || 'Ramin Fathian'}`,
    description: t('pub.intro'),
    image: settings.og_image,
    path: lang === 'fa' ? '/fa/publications' : '/publications',
  });

  const items = data?.items || [];
  const years = data?.years || [];
  const types = data?.types || [];

  const profileLinks = useMemo(
    () =>
      [
        ['Google Scholar', metrics?.google_scholar_url],
        ['ORCID', metrics?.orcid_url],
        ['PubMed', metrics?.pubmed_url],
        ['ResearchGate', metrics?.researchgate_url],
      ].filter(([, url]) => Boolean(url)) as Array<[string, string]>,
    [metrics],
  );

  const hasFilters = Boolean(query || year || type);

  return (
    <div>
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div aria-hidden className="absolute inset-0">
          <img src="/images/papers.jpg" alt="" className="absolute end-[-8%] top-[-20%] h-[150%] w-[62%] object-cover opacity-25 [mask-image:radial-gradient(ellipse_55%_55%_at_60%_45%,#000_30%,transparent_75%)]" />
          <div className="absolute inset-0 bg-gradient-to-b from-midnight/85 via-midnight/92 to-midnight" />
        </div>
        <div className="container-page relative py-14 sm:py-16">
          <span className="label">{t('pub.title')}</span>
          <h1 className="h1 mt-4 max-w-3xl text-ink">{t('pub.heading')}</h1>
          <p className="mt-4 max-w-2xl text-[14.5px] leading-[1.85] text-muted">{t('pub.intro')}</p>

          <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <div className="flex items-center gap-2">
                <span className="label">{t('pub.metrics')}</span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Metric label={t('pub.totalPublications')} value={metrics?.total_publications} formatNumber={formatNumber} />
                <Metric label={t('pub.totalCitations')} value={metrics?.total_citations} formatNumber={formatNumber} />
                <Metric label={t('pub.hIndex')} value={metrics?.h_index} formatNumber={formatNumber} />
                <Metric label={t('pub.i10')} value={metrics?.i10_index} formatNumber={formatNumber} />
              </div>
              <p className="mt-3 max-w-xl text-[11px] leading-relaxed text-muted/60">
                {pick(metrics?.metrics_note_en, metrics?.metrics_note_fa) || t('pub.metricsNote')}
              </p>
            </div>

            {profileLinks.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {profileLinks.map(([label, url]) => (
                  <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chip hover:border-accent/40 hover:text-accent"
                  >
                    {label} <ArrowUpRight className="h-3 w-3" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-page">
          <div className="card mb-8 flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
            <div className="flex flex-1 items-center gap-2 rounded-lg border border-white/10 bg-[#061324] px-3 py-2 focus-within:border-accent/40">
              <Search className="h-4 w-4 shrink-0 text-muted" strokeWidth={1.8} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('pub.searchPlaceholder')}
                aria-label={t('common.search')}
                className="w-full bg-transparent text-[13px] text-ink placeholder:text-muted/50 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="hidden items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-muted/50 sm:inline-flex">
                <Filter className="h-3.5 w-3.5" strokeWidth={1.8} />
                {t('common.filters')}
              </span>
              <select value={year} onChange={(event) => setYear(event.target.value)} className="field !w-auto !py-2 text-[12.5px]" aria-label={t('common.year')}>
                <option value="">{t('common.year')}: {t('common.all')}</option>
                {years.map((value: number) => (
                  <option key={value} value={value}>{value}</option>
                ))}
              </select>
              <select value={type} onChange={(event) => setType(event.target.value)} className="field !w-auto !py-2 text-[12.5px]" aria-label={t('common.type')}>
                <option value="">{t('common.type')}: {t('common.all')}</option>
                {types.map((value: string) => (
                  <option key={value} value={value}>{value}</option>
                ))}
              </select>
              <select value={sort} onChange={(event) => setSort(event.target.value)} className="field !w-auto !py-2 text-[12.5px]" aria-label={t('common.sort')}>
                <option value="newest">{t('common.sortNewest')}</option>
                <option value="oldest">{t('common.sortOldest')}</option>
                <option value="citations">{t('common.sortCitations')}</option>
              </select>
              {hasFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setYear('');
                    setType('');
                  }}
                  className="text-[12px] text-accent hover:underline"
                >
                  {t('common.clear')}
                </button>
              )}
            </div>
          </div>

          <p className="mb-4 text-[11.5px] uppercase tracking-[0.16em] text-muted/50">
            {items.length} {t('pub.results')}
          </p>

          <div className="space-y-3">
            {loading && <p className="text-sm text-muted">{t('common.loading')}</p>}
            {items.map((publication: any, index: number) => (
              <Reveal key={publication.id} delay={Math.min(index, 8) * 40}>
                <PublicationCard publication={publication} />
              </Reveal>
            ))}
          </div>

          {!loading && !items.length && <EmptyState title={t('common.noResults')} />}

          <div className="mt-10 flex flex-wrap items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.015] px-4 py-3">
            <BookOpen className="h-4 w-4 text-accent/70" strokeWidth={1.6} />
            <p className="text-[11.5px] leading-relaxed text-muted/70">
              {isFa
                ? 'شناسه‌ها (DOI/PMID) و شمار ارجاع‌ها تنها از پنل مدیریت و با داده‌های تأییدشده وارد می‌شوند. هیچ مقدار ساختگی نمایش داده نمی‌شود.'
                : 'Identifiers (DOI/PMID) and citation counts are entered only through the dashboard, from verified sources. Nothing is generated automatically.'}
            </p>
            <Link to={l('/cv')} className="ms-auto text-[12px] font-medium text-accent hover:underline">
              {t('nav.cv')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
