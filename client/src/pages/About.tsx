import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Brain, CheckCircle2, GraduationCap, Quote, Stethoscope } from 'lucide-react';
import { useLang } from '../lib/i18n';
import { useSite } from '../lib/site';
import { useApi } from '../lib/api';
import { useSeo } from '../lib/seo';
import { Reveal, SectionHead, AreaIcon, EmptyState } from '../components/ui';
import { ArticleCard } from '../components/cards';

export default function About() {
  const { t, l, pick, lang, isFa } = useLang();
  const { data } = useSite();
  const profile = data?.profile;
  const settings = data?.settings || {};
  const articles = useApi<any[]>('/public/articles?limit=3');

  useSeo({
    title: `${t('nav.about')} — ${pick(profile?.full_name_en, profile?.full_name_fa) || 'Ramin Fathian'}`,
    description: pick(profile?.bio_short_en, profile?.bio_short_fa),
    image: profile?.portrait_url,
    path: lang === 'fa' ? '/fa/about' : '/about',
  });

  const paragraphs = String(pick(profile?.bio_long_en, profile?.bio_long_fa) || '')
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean);

  const credentials = String(pick(profile?.credentials_en, profile?.credentials_fa) || '')
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean);

  return (
    <div>
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div aria-hidden className="absolute inset-0">
          <img src="/images/neural-texture.jpg" alt="" className="h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-b from-midnight/70 via-midnight/85 to-midnight" />
        </div>
        <div className="container-page relative py-16 sm:py-20">
          <span className="label">{t('home.aboutLabel')}</span>
          <h1 className="h1 mt-4 max-w-3xl text-ink">{t('home.aboutHeading')}</h1>
          <p className="mt-5 max-w-2xl text-[15px] leading-[1.85] text-muted">
            {pick(profile?.bio_short_en, profile?.bio_short_fa)}
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container-page grid gap-10 lg:grid-cols-[340px_1fr] lg:gap-14">
          <div className="space-y-4">
            <Reveal>
              <div className="card overflow-hidden">
                <img
                  src={profile?.portrait_url || '/images/head-neural.jpg'}
                  alt={isFa ? 'پرترهٔ حرفه‌ای' : 'Professional portrait'}
                  className="aspect-[4/5] w-full object-cover"
                  loading="lazy"
                />
              </div>
            </Reveal>
            <Reveal delay={80}>
              <div className="card p-5">
                <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted/60">
                  {isFa ? 'اعتبارنامه‌ها' : 'Credentials'}
                </h3>
                <ul className="space-y-2.5">
                  {credentials.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-muted">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent/70" strokeWidth={1.8} />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 border-t border-white/[0.07] pt-3 text-[11px] leading-relaxed text-muted/60">
                  {isFa
                    ? 'همهٔ موارد از پنل مدیریت قابل ویرایش است. تنها اطلاعات تأییدشده منتشر کنید.'
                    : 'All credentials are editable in the dashboard. Publish only verified information.'}
                </p>
              </div>
            </Reveal>
          </div>

          <div>
            <Reveal>
              <div className="space-y-4">
                {paragraphs.map((paragraph, index) => (
                  <p key={index} className="text-[15px] leading-[1.95] text-[#C7D5E6]">
                    {paragraph}
                  </p>
                ))}
              </div>
            </Reveal>

            <Reveal delay={80}>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="card p-5">
                  <Quote className="mb-3 h-5 w-5 text-accent/70" strokeWidth={1.6} />
                  <p className="text-[13.5px] leading-[1.85] text-muted">
                    {pick(profile?.philosophy_en, profile?.philosophy_fa)}
                  </p>
                  <p className="mt-4 text-[11px] uppercase tracking-[0.16em] text-muted/50">
                    {isFa ? 'فلسفهٔ پژوهش' : 'Research philosophy'}
                  </p>
                </div>
                <div className="card p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <Brain className="h-4 w-4 text-accent/80" strokeWidth={1.6} />
                    <h3 className="text-[12px] font-semibold uppercase tracking-[0.14em] text-ink">
                      {t('cv.interests')}
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(data?.researchAreas || []).map((area) => (
                      <span key={area.id} className="chip">
                        <AreaIcon name={area.icon} className="h-3 w-3 text-accent/70" />
                        {pick(area.title_en, area.title_fa)}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="card p-5">
                  <Stethoscope className="mb-3 h-5 w-5 text-accent/70" strokeWidth={1.6} />
                  <h3 className="text-[13px] font-semibold text-ink">{isFa ? 'پزشکی و علوم اعصاب' : 'Medicine & Neuroscience'}</h3>
                  <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
                    {isFa
                      ? 'کار بالینی و پژوهشی با تمرکز بر کارکرد مغز، اختلالات عصبی و کاربرد شواهد در تصمیم‌گیری بالینی.'
                      : 'Clinical and research work centred on brain function, neurological disorders, and the use of evidence in clinical decisions.'}
                  </p>
                </div>
                <div className="card p-5">
                  <GraduationCap className="mb-3 h-5 w-5 text-accent/70" strokeWidth={1.6} />
                  <h3 className="text-[13px] font-semibold text-ink">{isFa ? 'آموزش و مربی‌گری' : 'Education & Coaching'}</h3>
                  <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
                    {isFa
                      ? 'آموزش پزشکی، منتورشیپ پژوهشی و مربی‌گری حرفه‌ای برای پزشکان، پژوهشگران و بنیان‌گذاران.'
                      : 'Medical education, research mentorship and professional coaching for clinicians, researchers and founders.'}
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={160}>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to={l('/cv')} className="btn-primary">
                  {t('nav.cv')} <ArrowRight className="h-3.5 w-3.5 flip-x" />
                </Link>
                <Link to={l('/research')} className="btn-ghost">{t('nav.research')}</Link>
                <Link to={l('/contact')} className="btn-ghost">{t('nav.contact')}</Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section border-t border-white/[0.06] bg-panel/40">
        <div className="container-page">
          <SectionHead align="start" label={t('home.articlesLabel')} title={t('hub.latest')} />
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {(articles.data || []).slice(0, 3).map((article, index) => (
              <Reveal key={article.id} delay={index * 60}>
                <ArticleCard article={article} className="h-full" />
              </Reveal>
            ))}
          </div>
          {!articles.loading && !(articles.data || []).length && <EmptyState title={t('common.noResults')} />}
        </div>
      </section>
    </div>
  );
}
