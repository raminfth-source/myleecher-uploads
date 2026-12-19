import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, FlaskConical } from 'lucide-react';
import { useLang } from '../lib/i18n';
import { useSite } from '../lib/site';
import { useApi } from '../lib/api';
import { useSeo } from '../lib/seo';
import { EmptyState, Reveal, SampleBadge, StatusPill, cn } from '../components/ui';

export default function Research() {
  const { t, l, pick, lang, isFa } = useLang();
  const { data: site } = useSite();
  const { data, loading } = useApi<any[]>('/public/projects');
  const [area, setArea] = useState('all');

  useSeo({
    title: `${t('research.title')} — ${pick(site?.profile?.full_name_en, site?.profile?.full_name_fa) || 'Ramin Fathian'}`,
    description: t('research.intro'),
    image: '/images/neural-texture.jpg',
    path: lang === 'fa' ? '/fa/research' : '/research',
  });

  const projects = data || [];
  const areas = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((project) => {
      const value = pick(project.area_en, project.area_fa);
      if (value) set.add(value);
    });
    return Array.from(set);
  }, [projects, lang]);

  const filtered = area === 'all' ? projects : projects.filter((project) => pick(project.area_en, project.area_fa) === area);

  return (
    <div>
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div aria-hidden className="absolute inset-0">
          <img src="/images/neural-texture.jpg" alt="" className="h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-b from-midnight/85 via-midnight/92 to-midnight" />
        </div>
        <div className="container-page relative py-14 sm:py-16">
          <span className="label">{t('research.title')}</span>
          <h1 className="h1 mt-4 max-w-3xl text-ink">{t('research.heading')}</h1>
          <p className="mt-4 max-w-2xl text-[14.5px] leading-[1.85] text-muted">{t('research.intro')}</p>
        </div>
      </section>

      <section className="section">
        <div className="container-page">
          {areas.length > 0 && (
            <div className="mb-8 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setArea('all')}
                className={cn(
                  'rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition',
                  area === 'all' ? 'border-accent/40 bg-accent/10 text-accent' : 'border-white/10 bg-white/[0.03] text-muted hover:text-ink',
                )}
              >
                {t('research.allAreas')}
              </button>
              {areas.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setArea(value)}
                  className={cn(
                    'rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition',
                    area === value ? 'border-accent/40 bg-accent/10 text-accent' : 'border-white/10 bg-white/[0.03] text-muted hover:text-ink',
                  )}
                >
                  {value}
                </button>
              ))}
            </div>
          )}

          <div className="space-y-4">
            {loading && <p className="text-sm text-muted">{t('common.loading')}</p>}
            {filtered.map((project, index) => (
              <Reveal key={project.id} delay={Math.min(index, 6) * 50}>
                <Link
                  to={l(`/research/${project.slug}`)}
                  className="card card-hover group grid gap-0 overflow-hidden md:grid-cols-[280px_1fr]"
                >
                  <div className="relative min-h-[190px] overflow-hidden bg-navy">
                    {project.image_url && (
                      <img
                        src={project.image_url}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover opacity-65 transition duration-500 group-hover:scale-[1.04] group-hover:opacity-85"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent to-card/50 md:to-card" />
                  </div>
                  <div className="flex flex-col p-5 sm:p-6">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <StatusPill status={project.status} />
                      {pick(project.area_en, project.area_fa) && (
                        <span className="chip">{pick(project.area_en, project.area_fa)}</span>
                      )}
                      {project.sample && <SampleBadge label={t('common.sample')} />}
                    </div>
                    <h2 className="text-[17px] font-semibold leading-snug text-ink transition group-hover:text-accent">
                      {pick(project.title_en, project.title_fa)}
                    </h2>
                    <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-muted">
                      {pick(project.summary_en, project.summary_fa)}
                    </p>
                    <div className="mt-auto flex items-center gap-2 pt-5 text-[12px] font-medium text-accent">
                      {t('cta.viewProject')} <ArrowUpRight className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>

          {!loading && !filtered.length && <EmptyState title={t('common.noResults')} />}

          <div className="mt-10 flex flex-wrap items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.015] px-4 py-3">
            <FlaskConical className="h-4 w-4 text-accent/70" strokeWidth={1.6} />
            <p className="text-[11.5px] leading-relaxed text-muted/70">
              {isFa
                ? 'پروژه‌های مشخص‌شده به‌عنوان «نمونه» جای‌نگهدار هستند و تا جایگزینی با پروتکل واقعی منتشر نمی‌شوند.'
                : 'Projects marked as sample are placeholders and are clearly labelled until replaced with a real protocol.'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
