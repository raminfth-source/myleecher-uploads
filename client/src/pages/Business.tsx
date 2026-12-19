import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Compass, Target, TrendingUp } from 'lucide-react';
import { useLang } from '../lib/i18n';
import { useSite } from '../lib/site';
import { useApi } from '../lib/api';
import { useSeo } from '../lib/seo';
import { ArticleCard, ServiceCard } from '../components/cards';
import { EmptyState, Reveal, SectionHead } from '../components/ui';

const PILLARS = [
  { icon: Target, en: ['Clarity', 'Name the real problem before choosing a solution.'], fa: ['شفافیت', 'پیش از انتخاب راه‌حل، مسئلهٔ واقعی را نام‌گذاری کنید.'] },
  { icon: Compass, en: ['Structure', 'Turn intention into a plan with review points.'], fa: ['ساختار', 'قصد را به برنامه‌ای با نقاط بازبینی تبدیل کنید.'] },
  { icon: TrendingUp, en: ['Execution', 'Prefer small reversible steps over large promises.'], fa: ['اجرا', 'گام‌های کوچک و بازگشت‌پذیر را به وعده‌های بزرگ ترجیح دهید.'] },
];

export default function Business() {
  const { t, l, pick, lang, isFa } = useLang();
  const { data: site } = useSite();
  const services = useApi<any[]>('/public/services');
  const insights = useApi<any[]>('/public/articles?kind=business&limit=6');

  useSeo({
    title: `${t('business.title')} — ${pick(site?.profile?.full_name_en, site?.profile?.full_name_fa) || 'Ramin Fathian'}`,
    description: t('business.intro'),
    image: '/images/papers.jpg',
    path: lang === 'fa' ? '/fa/business' : '/business',
  });

  const list = services.data || [];
  const articles = insights.data || [];

  return (
    <div>
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div aria-hidden className="absolute inset-0">
          <img src="/images/papers.jpg" alt="" className="absolute end-[-10%] top-[-25%] h-[155%] w-[65%] object-cover opacity-25 [mask-image:radial-gradient(ellipse_55%_55%_at_60%_45%,#000_30%,transparent_75%)]" />
          <div className="absolute inset-0 bg-gradient-to-b from-midnight/85 via-midnight/92 to-midnight" />
        </div>
        <div className="container-page relative py-14 sm:py-16">
          <span className="label">{t('business.title')}</span>
          <h1 className="h1 mt-4 max-w-3xl text-ink">{t('business.heading')}</h1>
          <p className="mt-4 max-w-2xl text-[14.5px] leading-[1.85] text-muted">{t('business.intro')}</p>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {PILLARS.map((pillar, index) => {
              const copy = isFa ? pillar.fa : pillar.en;
              return (
                <Reveal key={copy[0]} delay={index * 60}>
                  <div className="card h-full p-5">
                    <pillar.icon className="mb-3 h-5 w-5 text-accent/80" strokeWidth={1.6} />
                    <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-ink">{copy[0]}</h2>
                    <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{copy[1]}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-page">
          <SectionHead align="start" label={isFa ? 'برنامه‌ها' : 'Programmes'} title={isFa ? 'خدمات و برنامه‌های آموزشی' : 'Services & programmes'} />
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {list.map((service, index) => (
              <Reveal key={service.id} delay={index * 60}>
                <ServiceCard service={service} />
              </Reveal>
            ))}
          </div>
          {!services.loading && !list.length && <EmptyState title={t('common.noResults')} />}
        </div>
      </section>

      <section className="section border-y border-white/[0.06] bg-panel/40">
        <div className="container-page">
          <SectionHead
            align="start"
            label={t('business.insights')}
            title={isFa ? 'یادداشت‌ها و بینش‌ها' : 'Insights & notes'}
            action={
              <Link to={l('/neuroscience')} className="btn-ghost">
                {t('cta.viewAll')} <ArrowRight className="h-3.5 w-3.5 flip-x" />
              </Link>
            }
          />
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article, index) => (
              <Reveal key={article.id} delay={index * 60}>
                <ArticleCard article={article} className="h-full" />
              </Reveal>
            ))}
          </div>
          {!insights.loading && !articles.length && (
            <EmptyState title={t('common.noResults')} note={isFa ? 'مقالات این بخش از پنل مدیریت اضافه می‌شوند.' : 'Articles for this section are added from the dashboard.'} />
          )}
        </div>
      </section>

      <section className="section">
        <div className="container-page">
          <Reveal>
            <div className="card flex flex-col items-start justify-between gap-6 p-8 sm:flex-row sm:items-center sm:p-10">
              <div>
                <h2 className="h2 text-ink">{isFa ? 'آمادهٔ یک گفت‌وگوی شفاف هستید؟' : 'Ready for a clearer conversation?'}</h2>
                <p className="body-text mt-2 max-w-xl">
                  {isFa
                    ? 'یک جلسهٔ کوتاه برای روشن‌کردن مسئله و انتخاب مسیر مناسب کافی است.'
                    : 'A short session is usually enough to clarify the problem and choose the right next step.'}
                </p>
              </div>
              <Link to={l('/contact')} className="btn-primary !px-6 !py-3">
                {t('cta.getInTouch')} <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
