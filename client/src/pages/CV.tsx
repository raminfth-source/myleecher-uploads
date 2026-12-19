import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Download, ExternalLink, Printer } from 'lucide-react';
import { useLang } from '../lib/i18n';
import { useSite } from '../lib/site';
import { useApi } from '../lib/api';
import { useSeo } from '../lib/seo';
import { AreaIcon, EmptyState, Reveal } from '../components/ui';

const KINDS: Array<[string, string]> = [
  ['education', 'cv.education'],
  ['training', 'cv.training'],
  ['research', 'cv.researchExp'],
  ['clinical', 'cv.clinical'],
  ['teaching', 'cv.teaching'],
  ['coaching', 'cv.coaching'],
  ['certification', 'cv.certifications'],
  ['award', 'cv.awards'],
  ['conference', 'cv.conferences'],
  ['membership', 'cv.memberships'],
];

const SKILL_GROUPS: Array<[string, string, string]> = [
  ['medical', 'Medical & Scientific', 'پزشکی و علمی'],
  ['research', 'Research', 'پژوهش'],
  ['technical', 'Technical', 'فنی'],
  ['business', 'Business & Education', 'کسب‌وکار و آموزش'],
];

export default function CV() {
  const { t, l, pick, lang, isFa } = useLang();
  const { data: site } = useSite();
  const { data, loading } = useApi<any>('/public/cv');

  const profile = data?.profile || site?.profile;
  const settings = site?.settings || {};

  useSeo({
    title: `${t('cv.title')} — ${pick(profile?.full_name_en, profile?.full_name_fa) || 'Ramin Fathian'}`,
    description: pick(settings.site_description_en, settings.site_description_fa),
    image: profile?.portrait_url,
    path: lang === 'fa' ? '/fa/cv' : '/cv',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: pick(profile?.full_name_en, profile?.full_name_fa),
      jobTitle: pick(profile?.role_line_en, profile?.role_line_fa),
      email: profile?.email,
      url: window.location.origin,
    },
  });

  const entries = data?.entries || [];
  const skills = data?.skills || [];
  const publications = data?.publications || [];
  const metrics = data?.metrics || site?.metrics;
  const cvFile = lang === 'fa' ? profile?.cv_url_fa : profile?.cv_url_en;

  const summary = String(pick(profile?.bio_long_en, profile?.bio_long_fa) || '')
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div>
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div aria-hidden className="absolute inset-0">
          <img src="/images/neural-texture.jpg" alt="" className="h-full w-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-b from-midnight/85 via-midnight/92 to-midnight" />
        </div>
        <div className="container-page relative py-14 sm:py-16">
          <span className="label">{t('cv.title')}</span>
          <h1 className="h1 mt-4 text-ink">{t('cv.heading')}</h1>
          <p className="mt-3 max-w-2xl text-[14.5px] leading-[1.85] text-muted">
            {pick(profile?.role_line_en, profile?.role_line_fa)}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            {cvFile ? (
              <a href={cvFile} target="_blank" rel="noopener noreferrer" className="btn-primary">
                <Download className="h-4 w-4" /> {t('cv.download')}
              </a>
            ) : (
              <a href={l('/cv/print')} target="_blank" rel="noopener noreferrer" className="btn-primary">
                <Printer className="h-4 w-4" /> {t('cv.print')}
              </a>
            )}
            <a href={l('/cv/print')} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              <ExternalLink className="h-3.5 w-3.5" /> {t('cv.print')}
            </a>
            <Link to={l('/contact')} className="btn-ghost">{t('nav.contact')}</Link>
          </div>
          {cvFile && (
            <p className="mt-3 text-[11px] text-muted/60">
              {isFa ? 'نسخهٔ PDF بارگذاری‌شده توسط مدیر سایت.' : 'An externally designed PDF supplied by the site owner.'}
            </p>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0">
            <div className="mb-10">
              <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted/60">{t('cv.summary')}</h2>
              <div className="space-y-3">
                {summary.map((paragraph, index) => (
                  <p key={index} className="text-[14.5px] leading-[1.9] text-[#C7D5E6]">{paragraph}</p>
                ))}
              </div>
            </div>

            {KINDS.map(([kind, labelKey]) => {
              const items = entries.filter((entry) => entry.kind === kind);
              return (
                <div key={kind} className="mb-10">
                  <h2 className="mb-4 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted/60">
                    {t(labelKey)}
                    <span className="h-px flex-1 bg-white/[0.07]" />
                  </h2>
                  {items.length ? (
                    <div className="space-y-4 border-s border-white/[0.08] ps-5">
                      {items.map((entry) => (
                        <Reveal key={entry.id}>
                          <div className="relative">
                            <span className="absolute -start-[26px] top-1.5 h-2 w-2 rounded-full bg-accent/70 ring-4 ring-midnight" />
                            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                              <h3 className="text-[14px] font-semibold text-ink">{pick(entry.title_en, entry.title_fa)}</h3>
                              {entry.period && <span className="text-[11.5px] font-medium text-accent/80">{entry.period}</span>}
                            </div>
                            <p className="mt-0.5 text-[12.5px] text-muted">
                              {[pick(entry.org_en, entry.org_fa), pick(entry.location_en, entry.location_fa)]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                            {pick(entry.description_en, entry.description_fa) && (
                              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted/75">
                                {pick(entry.description_en, entry.description_fa)}
                              </p>
                            )}
                          </div>
                        </Reveal>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[12px] text-muted/50">{t('cv.empty')}</p>
                  )}
                </div>
              );
            })}

            <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.05] px-4 py-3">
              <p className="text-[11px] leading-relaxed text-amber-100/70">{t('cv.note')}</p>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="card p-5">
              <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted/60">{t('cv.interests')}</h2>
              <div className="flex flex-wrap gap-1.5">
                {(site?.researchAreas || []).map((area) => (
                  <span key={area.id} className="chip">
                    <AreaIcon name={area.icon} className="h-3 w-3 text-accent/70" />
                    {pick(area.title_en, area.title_fa)}
                  </span>
                ))}
              </div>
            </div>

            <div className="card p-5">
              <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted/60">{t('cv.skills')}</h2>
              <div className="space-y-4">
                {SKILL_GROUPS.map(([group, en, fa]) => {
                  const items = skills.filter((skill) => skill.group_name === group);
                  if (!items.length) return null;
                  return (
                    <div key={group}>
                      <p className="mb-1.5 text-[10.5px] uppercase tracking-[0.14em] text-muted/50">{isFa ? fa : en}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {items.map((skill) => (
                          <span key={skill.id} className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-1 text-[11.5px] text-muted">
                            {pick(skill.name_en, skill.name_fa)}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card p-5">
              <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted/60">{t('pub.metrics')}</h2>
              <dl className="grid grid-cols-2 gap-3 text-center">
                {[
                  [t('pub.totalPublications'), metrics?.total_publications],
                  [t('pub.totalCitations'), metrics?.total_citations],
                  [t('pub.hIndex'), metrics?.h_index],
                  [t('pub.i10'), metrics?.i10_index],
                ].map(([label, value]) => (
                  <div key={String(label)} className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-2 py-3">
                    <dd className="text-[15px] font-bold text-ink">{Number(value) > 0 ? value : '—'}</dd>
                    <dt className="mt-1 text-[10px] uppercase tracking-[0.1em] text-muted/50">{label}</dt>
                  </div>
                ))}
              </dl>
              <Link to={l('/publications')} className="mt-3 inline-flex text-[12px] font-medium text-accent hover:underline">
                {t('pub.title')} →
              </Link>
            </div>

            <div className="card p-5">
              <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted/60">{t('cv.publications')}</h2>
              {publications.length ? (
                <ol className="space-y-2.5">
                  {publications.slice(0, 6).map((publication: any) => (
                    <li key={publication.id} className="text-[11.5px] leading-relaxed text-muted">
                      <Link to={l(`/publications/${publication.id}`)} className="transition hover:text-accent">
                        {publication.title}
                      </Link>
                      <span className="block text-[10.5px] text-muted/50">
                        {[publication.journal, publication.year].filter(Boolean).join(' · ')}
                      </span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-[12px] text-muted/50">{t('cv.empty')}</p>
              )}
            </div>
          </aside>
        </div>

        {!loading && !entries.length && <div className="container-page"><EmptyState title={t('cv.empty')} /></div>}
      </section>
    </div>
  );
}
