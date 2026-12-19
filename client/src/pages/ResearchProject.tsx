import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, HelpCircle, ListChecks, Users, Wrench } from 'lucide-react';
import { useLang } from '../lib/i18n';
import { useSite } from '../lib/site';
import { useApi } from '../lib/api';
import { useSeo } from '../lib/seo';
import { EmptyState, Reveal, SampleBadge, StatusPill } from '../components/ui';

function Section({ icon: Icon, title, children }: { icon: any; title: string; children: React.ReactNode }) {
  return (
    <div className="card p-5">
      <div className="mb-2 flex items-center gap-2">
        <Icon className="h-4 w-4 text-accent/80" strokeWidth={1.6} />
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted/60">{title}</h2>
      </div>
      <p className="whitespace-pre-line text-[13.5px] leading-[1.85] text-[#C7D5E6]">{children}</p>
    </div>
  );
}

export default function ResearchProject() {
  const { slug } = useParams();
  const { t, l, pick, lang, isFa } = useLang();
  const { data: site } = useSite();
  const { data, loading, error } = useApi<any>(`/public/projects/${slug}`);
  const project = data?.project;
  const related = data?.related || [];

  useSeo({
    title: project ? `${pick(project.title_en, project.title_fa)} — ${t('research.title')}` : t('common.loading'),
    description: project ? pick(project.summary_en, project.summary_fa) : '',
    image: project?.image_url,
    path: window.location.pathname,
  });

  if (loading) return <div className="container-page py-24 text-sm text-muted">{t('common.loading')}</div>;
  if (error || !project) {
    return (
      <div className="container-page py-24">
        <EmptyState title={t('common.noResults')} note={error || undefined} />
        <div className="mt-6 flex justify-center">
          <Link to={l('/research')} className="btn-ghost">{t('research.title')}</Link>
        </div>
      </div>
    );
  }

  const description = String(pick(project.description_en, project.description_fa) || '')
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean);

  const links = String(project.links || '')
    .split(',')
    .map((link) => link.trim())
    .filter(Boolean);

  return (
    <div>
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div aria-hidden className="absolute inset-0">
          {project.image_url && <img src={project.image_url} alt="" className="h-full w-full object-cover opacity-25" />}
          <div className="absolute inset-0 bg-gradient-to-b from-midnight/85 via-midnight/92 to-midnight" />
        </div>
        <div className="container-page relative py-12 sm:py-16">
          <Link to={l('/research')} className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted transition hover:text-accent">
            <ArrowLeft className="h-3.5 w-3.5 flip-x" />
            {t('research.title')}
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <StatusPill status={project.status} />
            {pick(project.area_en, project.area_fa) && <span className="chip">{pick(project.area_en, project.area_fa)}</span>}
            {project.sample && <SampleBadge label={t('common.sample')} />}
          </div>

          <h1 className="mt-4 max-w-3xl text-[clamp(1.7rem,3.4vw,2.6rem)] font-bold leading-[1.18] tracking-[-0.02em] text-ink">
            {pick(project.title_en, project.title_fa)}
          </h1>
          <p className="mt-4 max-w-2xl text-[14.5px] leading-[1.85] text-muted">
            {pick(project.summary_en, project.summary_fa)}
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted/60">{t('research.overview')}</h2>
            <div className="space-y-4">
              {description.map((paragraph, index) => (
                <p key={index} className="text-[15px] leading-[1.9] text-[#C7D5E6]">{paragraph}</p>
              ))}
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {pick(project.question_en, project.question_fa) && (
                <Section icon={HelpCircle} title={t('research.question')}>
                  {pick(project.question_en, project.question_fa)}
                </Section>
              )}
              {pick(project.objectives_en, project.objectives_fa) && (
                <Section icon={ListChecks} title={t('research.objectives')}>
                  {pick(project.objectives_en, project.objectives_fa)}
                </Section>
              )}
              {pick(project.methodology_en, project.methodology_fa) && (
                <Section icon={Wrench} title={t('research.methodology')}>
                  {pick(project.methodology_en, project.methodology_fa)}
                </Section>
              )}
              {project.collaborators && (
                <Section icon={Users} title={t('research.collaborators')}>
                  {project.collaborators}
                </Section>
              )}
            </div>

            {links.length > 0 && (
              <>
                <h2 className="mb-3 mt-10 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted/60">{t('research.links')}</h2>
                <div className="flex flex-wrap gap-2">
                  {links.map((link) => (
                    <a key={link} href={link} target="_blank" rel="noopener noreferrer" className="btn-ghost !py-2 text-[12px]">
                      {link.replace(/^https?:\/\//, '').slice(0, 42)} <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ))}
                </div>
              </>
            )}

            {related.length > 0 && (
              <>
                <h2 className="mb-3 mt-10 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted/60">{t('common.related')}</h2>
                <div className="space-y-3">
                  {related.map((item: any, index: number) => (
                    <Reveal key={item.id} delay={index * 50}>
                      <Link to={l(`/research/${item.slug}`)} className="card card-hover group flex items-center justify-between gap-4 p-4">
                        <div>
                          <p className="text-[13.5px] font-medium text-ink transition group-hover:text-accent">
                            {pick(item.title_en, item.title_fa)}
                          </p>
                          <p className="mt-1 text-[11.5px] text-muted">{pick(item.summary_en, item.summary_fa)}</p>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition group-hover:text-accent" />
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
                {isFa ? 'جزئیات پروژه' : 'Project details'}
              </h2>
              <dl className="space-y-3 text-[12.5px]">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted/60">{t('research.status')}</dt>
                  <dd className="text-ink">{project.status}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted/60">{t('research.area')}</dt>
                  <dd className="text-end text-ink">{pick(project.area_en, project.area_fa) || '—'}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted/60">{t('research.collaborators')}</dt>
                  <dd className="text-end text-ink">{project.collaborators || '—'}</dd>
                </div>
              </dl>
            </div>

            <div className="card p-5">
              <p className="text-[11.5px] leading-relaxed text-muted/70">
                {isFa
                  ? 'دربارهٔ این پروژه یا همکاری در آن پرسشی دارید؟'
                  : 'Interested in this project or a possible collaboration?'}
              </p>
              <Link to={l('/contact')} className="btn-soft mt-3 w-full !py-2 text-[12px]">
                {t('cta.getInTouch')} <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
