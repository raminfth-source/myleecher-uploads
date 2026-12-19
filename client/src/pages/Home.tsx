import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Brain,
  ChevronDown,
  GraduationCap,
  Mail,
  MousePointer2,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { useLang } from '../lib/i18n';
import { useSite } from '../lib/site';
import { useApi } from '../lib/api';
import { useSeo } from '../lib/seo';
import { ArticleCard, AreaCard, ProjectCard, PublicationCard, ServiceCard } from '../components/cards';
import { Reveal, SectionHead, AreaIcon, EmptyState, cn } from '../components/ui';
import { SocialRow } from '../components/Footer';

function Headline({ text }: { text: string }) {
  const lines = String(text || '').split('\n').filter(Boolean);
  return (
    <>
      {lines.map((line, index) => (
        <span key={index} className="block">
          {line.split('*').map((part, partIndex) =>
            partIndex % 2 === 1 ? (
              <span key={partIndex} className="text-accent">{part}</span>
            ) : (
              <React.Fragment key={partIndex}>{part}</React.Fragment>
            ),
          )}
        </span>
      ))}
    </>
  );
}

function CredentialRow({ items }: { items: string[] }) {
  const icons = [Stethoscope, Brain, BookOpen, GraduationCap];
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      {items.slice(0, 4).map((item, index) => {
        const Icon = icons[index % icons.length];
        return (
          <span key={item} className="inline-flex items-center gap-2 text-[12.5px] font-medium text-muted">
            <Icon className="h-4 w-4 text-accent/80" strokeWidth={1.6} />
            {item}
          </span>
        );
      })}
    </div>
  );
}

const SKILL_GROUPS: Array<{ key: string; en: string; fa: string; icon: string }> = [
  { key: 'medical', en: 'Medical & Scientific', fa: 'پزشکی و علمی', icon: 'stethoscope' },
  { key: 'research', en: 'Research', fa: 'پژوهش', icon: 'book' },
  { key: 'technical', en: 'Technical', fa: 'فنی', icon: 'chart' },
  { key: 'business', en: 'Business & Education', fa: 'کسب‌وکار و آموزش', icon: 'graduation' },
];

export default function Home() {
  const { t, l, pick, lang, isFa } = useLang();
  const { data } = useSite();
  const profile = data?.profile;
  const settings = data?.settings || {};

  const articles = useApi<any[]>('/public/articles?featured=true&limit=6');
  const publications = useApi<{ items: any[] }>('/public/publications?sort=newest');
  const projects = useApi<any[]>('/public/projects');
  const services = useApi<any[]>('/public/services');
  const cv = useApi<{ skills: any[] }>('/public/cv');

  const [heroOffset, setHeroOffset] = React.useState(0);

  React.useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      setHeroOffset(Math.min(window.scrollY * 0.08, 34));
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useSeo({
    title: pick(settings.site_title_en, settings.site_title_fa) || 'Ramin Fathian',
    description: pick(settings.site_description_en, settings.site_description_fa),
    image: pick(profile?.secondary_image_url, profile?.secondary_image_url) || '/images/brain-hero.jpg',
    path: lang === 'fa' ? '/fa' : '/',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: pick(profile?.full_name_en, profile?.full_name_fa),
      jobTitle: pick(profile?.role_line_en, profile?.role_line_fa),
      email: profile?.email,
      url: window.location.origin,
      image: `${window.location.origin}${profile?.portrait_url || ''}`,
      knowsAbout: (data?.researchAreas || []).map((area) => pick(area.title_en, area.title_fa)),
    },
  });

  const featuredArticles = (articles.data || []).filter((a) => a.kind !== 'business').slice(0, 3);
  const selectedPublications = (publications.data?.items || []).slice(0, 2);
  const featuredProjects = (projects.data || []).slice(0, 2);
  const topServices = (services.data || []).slice(0, 3);
  const skills = cv.data?.skills || [];
  const credentials = String(pick(profile?.credentials_en, profile?.credentials_fa) || '')
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean);

  const heroLines = pick(profile?.hero_headline_en, profile?.hero_headline_fa);

  return (
    <div>
      {/* ---------------- hero ---------------- */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="absolute inset-0">
          <img
            src={profile?.secondary_image_url || '/images/brain-hero.jpg'}
            alt=""
            className="absolute end-[-14%] top-[-12%] h-[128%] w-[78%] object-cover opacity-[0.55] [mask-image:radial-gradient(ellipse_62%_62%_at_58%_45%,#000_35%,transparent_78%)] sm:end-[-8%] lg:end-0 lg:w-[62%]"
          />
          <div className="neural-bg" />
          <div className="neural-lines" />
        </div>

        <div className="container-page relative grid items-center gap-12 pb-20 pt-14 sm:pb-24 lg:grid-cols-[1.02fr_0.98fr] lg:pb-32 lg:pt-24">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/[0.07] px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-accent">
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.8} />
              {pick(profile?.hero_label_en, profile?.hero_label_fa)}
            </span>

            <h1 className="h1 mt-6 text-ink">
              <Headline text={heroLines} />
            </h1>

            <p className="mt-6 max-w-xl text-[15px] leading-[1.85] text-muted sm:text-[15.5px]">
              {pick(profile?.hero_subtitle_en, profile?.hero_subtitle_fa)}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to={l('/research')} className="btn-primary !px-6 !py-3">
                {t('cta.exploreResearch')}
                <ArrowRight className="h-4 w-4 flip-x" strokeWidth={2} />
              </Link>
              <Link to={l('/about')} className="btn-ghost !px-6 !py-3">
                {t('cta.discoverWork')}
              </Link>
            </div>

            <div className="mt-10 flex items-center gap-3 text-[11px] uppercase tracking-[0.18em] text-muted/60">
              <span className="h-px w-10 bg-white/15" />
              {pick(profile?.location_en, profile?.location_fa)}
            </div>
          </div>

          <div
            className="relative hidden justify-center lg:flex"
            style={{ transform: `translate3d(0, ${heroOffset}px, 0)`, willChange: 'transform' }}
          >
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_40%,rgba(32,213,245,0.26),transparent_62%)] blur-2xl" />
            <div aria-hidden className="absolute bottom-4 left-1/2 -z-10 h-40 w-[72%] -translate-x-1/2 rounded-[50%] bg-accent/20 blur-3xl" />
            <img
              src="/images/hero-portrait.webp"
              alt={isFa ? 'پرترهٔ رامین فتحیان، پزشک و پژوهشگر' : 'Portrait of Ramin Fathian, physician and researcher'}
              className="w-full max-w-[560px] object-contain drop-shadow-[0_40px_80px_rgba(0,0,0,0.6)]"
              style={{ maskImage: 'linear-gradient(to bottom, #000 88%, transparent 100%)' }}
            />
          </div>
        </div>

        <div className="relative flex justify-center pb-10">
          <span className="inline-flex flex-col items-center gap-2 text-[10.5px] uppercase tracking-[0.2em] text-muted/60">
            <MousePointer2 className="h-3.5 w-3.5" strokeWidth={1.6} />
            {t('hero.scroll')}
            <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
          </span>
        </div>
      </section>

      {/* ---------------- about ---------------- */}
      <section className="relative -mt-6 pb-16 sm:pb-20">
        <div className="container-page">
          <Reveal>
            <div className="card overflow-hidden">
              <div className="grid gap-0 lg:grid-cols-[260px_1fr_260px]">
                <div className="relative min-h-[220px] overflow-hidden bg-navy lg:min-h-full">
                  <img
                    src="/images/about-portrait.jpg"
                    alt={isFa ? 'رامین فتحیان در برابر برج خلیفه' : 'Ramin Fathian in front of the Burj Khalifa'}
                    className="h-full w-full object-cover object-[50%_38%]"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent to-card/40 lg:to-card" />
                </div>

                <div className="p-6 sm:p-8">
                  <div className="mb-3 flex items-center gap-2">
                    <span className="grid h-6 w-6 place-items-center rounded-md border border-accent/30 bg-accent/10 text-accent">
                      <Brain className="h-3.5 w-3.5" strokeWidth={1.8} />
                    </span>
                    <span className="label">{t('home.aboutLabel')}</span>
                  </div>
                  <h2 className="text-[1.35rem] font-bold leading-snug tracking-[-0.02em] text-ink sm:text-[1.55rem]">
                    {t('home.aboutHeading')}
                  </h2>
                  <p className="mt-2 text-[11.5px] font-medium uppercase tracking-[0.16em] text-accent/80">
                    {pick(profile?.full_name_en, profile?.full_name_fa)}
                    {pick(profile?.role_line_en, profile?.role_line_fa)
                      ? ` · ${pick(profile?.role_line_en, profile?.role_line_fa)}`
                      : ''}
                  </p>
                  <p className="mt-3 max-w-xl text-[13.5px] leading-[1.85] text-muted">
                    {pick(profile?.bio_short_en, profile?.bio_short_fa)}
                  </p>
                  <div className="mt-6 border-t border-white/[0.07] pt-5">
                    <CredentialRow items={credentials} />
                  </div>
                  <Link to={l('/about')} className="mt-6 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-accent hover:underline">
                    {t('cta.readMore')} <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="flex flex-col justify-between gap-6 border-t border-white/[0.07] p-6 sm:p-8 lg:border-s lg:border-t-0">
                  <p className="text-[13px] leading-[1.8] text-muted">
                    {pick(profile?.philosophy_en, profile?.philosophy_fa)}
                  </p>
                  <div className="border-s-2 border-accent/40 ps-4">
                    <p className="font-serif text-[17px] italic text-ink/90">
                      {pick(profile?.full_name_en, profile?.full_name_fa)}
                    </p>
                    <p className="mt-1 text-[10.5px] uppercase tracking-[0.16em] text-muted/60">
                      {pick(profile?.role_line_en, profile?.role_line_fa)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------- research areas ---------------- */}
      <section className="section pt-0">
        <div className="container-page">
          <SectionHead label={t('home.researchLabel')} title={t('home.researchHeading')} sub={t('home.researchSub')} />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(data?.researchAreas || []).slice(0, 4).map((area, index) => (
              <Reveal key={area.id} delay={index * 60}>
                <AreaCard area={area} />
              </Reveal>
            ))}
          </div>
          {(data?.researchAreas || []).length > 4 && (
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {data!.researchAreas.slice(4).map((area) => (
                <span key={area.id} className="chip">
                  <AreaIcon name={area.icon} className="h-3.5 w-3.5 text-accent/70" />
                  {pick(area.title_en, area.title_fa)}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ---------------- featured articles ---------------- */}
      <section className="section border-y border-white/[0.06] bg-panel/40">
        <div className="container-page">
          <SectionHead
            align="start"
            label={t('home.articlesLabel')}
            title={t('home.articlesHeading')}
            sub={t('home.articlesSub')}
            action={
              <Link to={l('/neuroscience')} className="btn-ghost">
                {t('cta.viewAll')} <ArrowRight className="h-3.5 w-3.5 flip-x" />
              </Link>
            }
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {articles.loading && <p className="text-sm text-muted">{t('common.loading')}</p>}
            {!articles.loading && !featuredArticles.length && (
              <div className="md:col-span-2 lg:col-span-3">
                <EmptyState title={t('common.noResults')} note={t('cv.empty')} />
              </div>
            )}
            {featuredArticles.map((article, index) => (
              <Reveal key={article.id} delay={index * 70}>
                <ArticleCard article={article} className="h-full" />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- publications ---------------- */}
      <section className="section">
        <div className="container-page grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div>
            <SectionHead align="start" label={t('home.publicationsLabel')} title={t('home.publicationsHeading')} sub={t('home.publicationsSub')} />
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to={l('/publications')} className="btn-primary">
                {t('cta.browseAll')} <ArrowRight className="h-3.5 w-3.5 flip-x" />
              </Link>
              <Link to={l('/cv')} className="btn-ghost">{t('nav.cv')}</Link>
            </div>
          </div>
          <div className="space-y-3">
            {selectedPublications.map((publication, index) => (
              <Reveal key={publication.id} delay={index * 70}>
                <PublicationCard publication={publication} />
              </Reveal>
            ))}
            {!publications.loading && !selectedPublications.length && (
              <EmptyState title={t('common.noResults')} />
            )}
          </div>
        </div>
      </section>

      {/* ---------------- projects ---------------- */}
      <section className="section border-y border-white/[0.06] bg-panel/40">
        <div className="container-page">
          <SectionHead
            align="start"
            label={t('home.projectsLabel')}
            title={t('home.projectsHeading')}
            sub={t('home.projectsSub')}
            action={
              <Link to={l('/research')} className="btn-ghost">
                {t('cta.viewProjects')} <ArrowRight className="h-3.5 w-3.5 flip-x" />
              </Link>
            }
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {featuredProjects.map((project, index) => (
              <Reveal key={project.id} delay={index * 70}>
                <ProjectCard project={project} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- business ---------------- */}
      <section className="section">
        <div className="container-page grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <SectionHead align="start" label={t('home.businessLabel')} title={t('home.businessHeading')} sub={t('home.businessSub')} />
            <Link to={l('/business')} className="btn-soft mt-6">
              {t('nav.business')} <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {topServices.map((service, index) => (
              <Reveal key={service.id} delay={index * 60}>
                <Link to={l(`/business/${service.slug}`)} className="card card-hover group flex items-center justify-between gap-4 p-5">
                  <div className="min-w-0">
                    <h3 className="text-[14.5px] font-semibold text-ink transition group-hover:text-accent">
                      {pick(service.title_en, service.title_fa)}
                    </h3>
                    <p className="mt-1 line-clamp-1 text-[12.5px] text-muted">{pick(service.description_en, service.description_fa)}</p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition group-hover:text-accent" />
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- skills ---------------- */}
      <section className="section border-y border-white/[0.06] bg-panel/40">
        <div className="container-page">
          <SectionHead label={t('home.skillsLabel')} title={t('home.skillsHeading')} sub={t('home.skillsSub')} />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SKILL_GROUPS.map((group, index) => {
              const items = skills.filter((skill) => skill.group_name === group.key);
              return (
                <Reveal key={group.key} delay={index * 60}>
                  <div className="card h-full p-5">
                    <div className="mb-3 flex items-center gap-2.5">
                      <span className="grid h-8 w-8 place-items-center rounded-lg border border-accent/25 bg-accent/[0.07] text-accent">
                        <AreaIcon name={group.icon} className="h-4 w-4" />
                      </span>
                      <h3 className="text-[13px] font-semibold uppercase tracking-[0.1em] text-ink">
                        {isFa ? group.fa : group.en}
                      </h3>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {items.map((skill) => (
                        <span key={skill.id} className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-1 text-[11.5px] text-muted">
                          {pick(skill.name_en, skill.name_fa)}
                        </span>
                      ))}
                      {!items.length && <span className="text-[12px] text-muted/60">—</span>}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------- CV CTA ---------------- */}
      <section className="section">
        <div className="container-page">
          <Reveal>
            <div className="card relative overflow-hidden p-8 sm:p-12">
              <div aria-hidden className="absolute inset-0 opacity-[0.35]">
                <img src="/images/neural-texture.jpg" alt="" className="h-full w-full object-cover" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-r from-midnight via-midnight/85 to-midnight/40" />
              </div>
              <div className="relative max-w-2xl">
                <span className="label">{t('home.cvLabel')}</span>
                <h2 className="h2 mt-3 text-ink">{t('home.cvHeading')}</h2>
                <p className="body-text mt-3">{t('home.cvSub')}</p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link to={l('/cv')} className="btn-primary">
                    {t('cta.viewCv')} <ArrowRight className="h-3.5 w-3.5 flip-x" />
                  </Link>
                  <a href={l('/cv/print')} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                    {t('cv.download')}
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------- contact ---------------- */}
      <section className="section pt-0">
        <div className="container-page">
          <Reveal>
            <div className="card relative overflow-hidden p-8 sm:p-10">
              <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
                <div>
                  <div className="mb-3 flex items-center gap-2">
                    <span className="grid h-6 w-6 place-items-center rounded-md border border-accent/30 bg-accent/10 text-accent">
                      <Mail className="h-3.5 w-3.5" strokeWidth={1.8} />
                    </span>
                    <span className="label">{t('home.contactLabel')}</span>
                  </div>
                  <h2 className="h2 text-ink">{t('home.contactHeading')}</h2>
                  <p className="body-text mt-3 max-w-xl">{t('home.contactSub')}</p>
                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <a href={`mailto:${profile?.email || ''}`} className="text-[13px] text-accent hover:underline">
                      {profile?.email}
                    </a>
                    <SocialRow size="sm" />
                  </div>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                  <Link to={l('/contact')} className="btn-primary !px-6 !py-3">
                    {t('cta.sendMessage')} <ArrowRight className="h-3.5 w-3.5 flip-x" />
                  </Link>
                  <Link to={l('/publications')} className="btn-ghost !px-6 !py-3">
                    {t('nav.publications')}
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
