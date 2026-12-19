import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Check, Copy, Download, FileText, Quote } from 'lucide-react';
import { useLang } from '../lib/i18n';
import { useSite } from '../lib/site';
import { useApi } from '../lib/api';
import { useSeo } from '../lib/seo';
import { EmptyState, SampleBadge, Reveal } from '../components/ui';

export default function PublicationDetail() {
  const { id } = useParams();
  const { t, l, pick, lang, isFa, formatNumber } = useLang();
  const { data: site } = useSite();
  const { data, loading, error } = useApi<any>(`/public/publications/${id}`);
  const [copied, setCopied] = useState(false);

  const publication = data?.publication;
  const related = data?.related || [];

  useSeo({
    title: publication ? `${publication.title} — ${t('pub.title')}` : t('common.loading'),
    description: publication?.abstract,
    image: publication?.cover_url,
    path: window.location.pathname,
    type: 'article',
    jsonLd: publication
      ? {
          '@context': 'https://schema.org',
          '@type': 'ScholarlyArticle',
          headline: publication.title,
          abstract: publication.abstract,
          datePublished: publication.year ? String(publication.year) : undefined,
          author: String(publication.authors || '')
            .split(',')
            .map((name: string) => name.trim())
            .filter(Boolean)
            .map((name: string) => ({ '@type': 'Person', name })),
          isPartOf: publication.journal ? { '@type': 'Periodical', name: publication.journal } : undefined,
          identifier: [publication.doi && `https://doi.org/${publication.doi}`, publication.pmid && `PMID:${publication.pmid}`].filter(Boolean),
          sameAs: [publication.journal_url, publication.pubmed_url, publication.fulltext_url].filter(Boolean),
        }
      : undefined,
  });

  if (loading) return <div className="container-page py-24 text-sm text-muted">{t('common.loading')}</div>;
  if (error || !publication) {
    return (
      <div className="container-page py-24">
        <EmptyState title={t('common.noResults')} note={error || undefined} />
        <div className="mt-6 flex justify-center">
          <Link to={l('/publications')} className="btn-ghost">{t('pub.title')}</Link>
        </div>
      </div>
    );
  }

  const citation = [
    `${publication.authors} (${publication.year || 'n.d.'}).`,
    `${publication.title}.`,
    publication.journal ? `${publication.journal}` : '',
    publication.volume ? `${publication.volume}${publication.issue ? `(${publication.issue})` : ''}` : '',
    publication.pages ? `${publication.pages}.` : '',
    publication.doi ? `https://doi.org/${publication.doi}` : '',
  ]
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

  const copyCitation = async () => {
    try {
      await navigator.clipboard.writeText(citation);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      /* ignore */
    }
  };

  const keywords = String(publication.keywords || '')
    .split(',')
    .map((keyword) => keyword.trim())
    .filter(Boolean);

  const links = [
    ['DOI', publication.doi ? `https://doi.org/${publication.doi}` : ''],
    ['PubMed', publication.pubmed_url || (publication.pmid ? `https://pubmed.ncbi.nlm.nih.gov/${publication.pmid}/` : '')],
    [t('pub.journal'), publication.journal_url],
    ['Full text', publication.fulltext_url],
  ].filter(([, url]) => Boolean(url)) as Array<[string, string]>;

  return (
    <div>
      <section className="border-b border-white/[0.06] bg-panel/30">
        <div className="container-page py-12 sm:py-14">
          <Link to={l('/publications')} className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted transition hover:text-accent">
            <ArrowLeft className="h-3.5 w-3.5 flip-x" />
            {t('pub.title')}
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="chip-accent">{publication.pub_type}</span>
            {publication.year && <span className="chip">{publication.year}</span>}
            {publication.pub_status && <span className="chip">{publication.pub_status}</span>}
            {publication.sample && <SampleBadge label={t('common.sample')} />}
          </div>

          <h1 className="mt-4 max-w-4xl text-[clamp(1.5rem,3vw,2.25rem)] font-bold leading-[1.25] tracking-[-0.02em] text-ink">
            {publication.title}
          </h1>

          <p className="mt-3 max-w-3xl text-[13.5px] leading-relaxed text-muted">{publication.authors}</p>

          <p className="mt-2 text-[12.5px] text-muted/70">
            {[
              publication.journal,
              publication.year,
              publication.volume && `${publication.volume}${publication.issue ? `(${publication.issue})` : ''}`,
              publication.pages,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>

          {publication.sample && (
            <div className="mt-6 max-w-2xl rounded-xl border border-amber-400/25 bg-amber-400/[0.07] px-4 py-3">
              <p className="text-[12px] leading-relaxed text-amber-100/90">{t('pub.sampleNotice')}</p>
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted/60">{t('pub.abstract')}</h2>
            <p className="whitespace-pre-line text-[14.5px] leading-[1.9] text-[#C7D5E6]">
              {publication.abstract || '—'}
            </p>

            {keywords.length > 0 && (
              <>
                <h2 className="mb-3 mt-10 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted/60">{t('pub.keywords')}</h2>
                <div className="flex flex-wrap gap-2">
                  {keywords.map((keyword) => (
                    <span key={keyword} className="chip">{keyword}</span>
                  ))}
                </div>
              </>
            )}

            <h2 className="mb-3 mt-10 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted/60">{t('pub.citationInfo')}</h2>
            <div className="card p-5">
              <p className="text-[13px] leading-relaxed text-muted">{citation}</p>
              <button type="button" onClick={copyCitation} className="btn-ghost mt-4 !px-3 !py-1.5 text-[12px]">
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? t('common.copied') : t('pub.copyCitation')}
              </button>
            </div>

            {related.length > 0 && (
              <>
                <h2 className="mb-3 mt-10 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted/60">{t('common.related')}</h2>
                <div className="space-y-3">
                  {related.map((item: any, index: number) => (
                    <Reveal key={item.id} delay={index * 50}>
                      <Link to={l(`/publications/${item.id}`)} className="card card-hover group flex items-start justify-between gap-4 p-4">
                        <div>
                          <p className="text-[13.5px] font-medium leading-snug text-ink transition group-hover:text-accent">{item.title}</p>
                          <p className="mt-1 text-[11.5px] text-muted">{item.authors}</p>
                          <p className="mt-1 text-[11px] text-muted/60">
                            {[item.journal, item.year].filter(Boolean).join(' · ')}
                          </p>
                        </div>
                        <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-muted transition group-hover:text-accent" />
                      </Link>
                    </Reveal>
                  ))}
                </div>
              </>
            )}
          </div>

          <aside className="space-y-4">
            <div className="card p-5">
              <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted/60">
                {isFa ? 'شناسه‌ها و پیوندها' : 'Identifiers & links'}
              </h2>
              <dl className="space-y-3 text-[12.5px]">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted/60">DOI</dt>
                  <dd className="font-mono text-[11.5px] text-ink">{publication.doi || '—'}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted/60">PMID</dt>
                  <dd className="font-mono text-[11.5px] text-ink">{publication.pmid || '—'}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted/60">{t('pub.citations')}</dt>
                  <dd className="inline-flex items-center gap-1 text-ink">
                    <Quote className="h-3 w-3 text-accent/70" />
                    {Number(publication.citations) > 0 ? formatNumber(publication.citations) : '—'}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 space-y-2 border-t border-white/[0.07] pt-4">
                {links.map(([label, url]) => (
                  <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 text-[12.5px] text-muted transition hover:text-accent"
                  >
                    {label} <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ))}
                {publication.pdf_url && (
                  <a href={publication.pdf_url} target="_blank" rel="noopener noreferrer" className="btn-soft mt-2 w-full !py-2 text-[12px]">
                    <Download className="h-3.5 w-3.5" /> {t('pub.downloadPdf')}
                  </a>
                )}
              </div>
            </div>

            <div className="card p-5">
              <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted/60">
                {isFa ? 'دربارهٔ این پایگاه' : 'About this record'}
              </h2>
              <p className="text-[11.5px] leading-relaxed text-muted/70">
                {isFa
                  ? 'این اطلاعات از پنل مدیریت وارد شده است. برای اصلاح یا افزودن شناسه با من تماس بگیرید.'
                  : 'This record is maintained through the admin dashboard. Contact me to correct or add an identifier.'}
              </p>
              <Link to={l('/contact')} className="mt-3 inline-flex text-[12px] font-medium text-accent hover:underline">
                {t('cta.getInTouch')} →
              </Link>
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-white/[0.015] p-4">
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-muted/50">
                <FileText className="h-3.5 w-3.5" /> {pick(site?.profile?.full_name_en, site?.profile?.full_name_fa)}
              </div>
              <p className="mt-2 text-[11.5px] leading-relaxed text-muted/60">
                {pick(site?.profile?.role_line_en, site?.profile?.role_line_fa)}
              </p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
