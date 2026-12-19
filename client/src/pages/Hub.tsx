import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useLang } from '../lib/i18n';
import { useSite } from '../lib/site';
import { useApi } from '../lib/api';
import { useSeo } from '../lib/seo';
import { ArticleCard, CategoryCard } from '../components/cards';
import { EmptyState, Reveal, SectionHead, cn } from '../components/ui';

export default function Hub({ kind }: { kind: 'neuroscience' | 'medicine' }) {
  const { t, l, pick, lang, isFa } = useLang();
  const { data } = useSite();
  const { slug } = useParams();
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>(slug || 'all');

  const articles = useApi<any[]>(`/public/articles?kind=${kind}&limit=200`);
  const categories = (data?.categories || []).filter((c) => c.kind === kind);

  const settings = data?.settings || {};
  const title = kind === 'neuroscience' ? t('hub.neuroscienceTitle') : t('hub.medicineTitle');
  const heading = kind === 'neuroscience' ? t('hub.neuroscienceHeading') : t('hub.medicineHeading');
  const intro = kind === 'neuroscience' ? t('hub.neuroscienceIntro') : t('hub.medicineIntro');

  useSeo({
    title: `${title} — ${pick(data?.profile?.full_name_en, data?.profile?.full_name_fa) || 'Ramin Fathian'}`,
    description: intro,
    image: pick(settings.og_image, settings.og_image),
    path: lang === 'fa' ? `/fa/${kind}` : `/${kind}`,
  });

  const list = articles.data || [];

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return list.filter((article) => {
      const matchesCategory = activeCategory === 'all' || article.category_slug === activeCategory;
      if (!matchesCategory) return false;
      if (!term) return true;
      return [article.title_en, article.title_fa, article.excerpt_en, article.excerpt_fa, article.tags]
        .filter(Boolean)
        .some((value: string) => String(value).toLowerCase().includes(term));
    });
  }, [list, activeCategory, query]);

  const featured = list.filter((article) => article.featured).slice(0, 3);
  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    list.forEach((article) => {
      if (article.category_slug) map[article.category_slug] = (map[article.category_slug] || 0) + 1;
    });
    return map;
  }, [list]);

  const isFiltering = activeCategory !== 'all' || query.trim().length > 0;

  return (
    <div>
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div aria-hidden className="absolute inset-0">
          <img
            src={kind === 'neuroscience' ? '/images/brain-hero.jpg' : '/images/head-neural.jpg'}
            alt=""
            className="absolute end-[-10%] top-[-30%] h-[160%] w-[70%] object-cover opacity-30 [mask-image:radial-gradient(ellipse_55%_55%_at_60%_45%,#000_30%,transparent_75%)]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-midnight/80 via-midnight/90 to-midnight" />
        </div>
        <div className="container-page relative py-14 sm:py-16">
          <span className="label">{title}</span>
          <h1 className="h1 mt-4 max-w-3xl text-ink">{heading}</h1>
          <p className="mt-4 max-w-2xl text-[14.5px] leading-[1.85] text-muted">{intro}</p>

          <div className="mt-8 flex max-w-xl items-center gap-2 rounded-full border border-white/10 bg-[#061324]/80 px-4 py-2 focus-within:border-accent/40">
            <Search className="h-4 w-4 shrink-0 text-muted" strokeWidth={1.8} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('common.searchPlaceholder')}
              aria-label={t('hub.searchArticles')}
              className="w-full bg-transparent text-[13.5px] text-ink placeholder:text-muted/50 focus:outline-none"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label={t('common.clear')} className="text-muted hover:text-ink">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-page">
          <div className="mb-8 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition',
                activeCategory === 'all'
                  ? 'border-accent/40 bg-accent/10 text-accent'
                  : 'border-white/10 bg-white/[0.03] text-muted hover:text-ink',
              )}
            >
              {t('common.all')} · {list.length}
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setActiveCategory(category.slug)}
                className={cn(
                  'rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition',
                  activeCategory === category.slug
                    ? 'border-accent/40 bg-accent/10 text-accent'
                    : 'border-white/10 bg-white/[0.03] text-muted hover:text-ink',
                )}
              >
                {pick(category.name_en, category.name_fa)}
                {counts[category.slug] ? <span className="ms-1.5 text-[10.5px] opacity-60">{counts[category.slug]}</span> : null}
              </button>
            ))}
          </div>

          {!isFiltering && featured.length > 0 && (
            <div className="mb-12">
              <h2 className="mb-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted/60">{t('hub.featured')}</h2>
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {featured.map((article, index) => (
                  <Reveal key={article.id} delay={index * 60}>
                    <ArticleCard article={article} className="h-full" />
                  </Reveal>
                ))}
              </div>
            </div>
          )}

          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted/60">
              {isFiltering ? `${filtered.length} ${t('pub.results')}` : t('hub.latest')}
            </h2>
            {isFiltering && (
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setQuery('');
                }}
                className="text-[12px] text-accent hover:underline"
              >
                {t('common.clear')}
              </button>
            )}
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {articles.loading && <p className="text-sm text-muted">{t('common.loading')}</p>}
            {filtered.map((article, index) => (
              <Reveal key={article.id} delay={Math.min(index, 6) * 50}>
                <ArticleCard article={article} className="h-full" />
              </Reveal>
            ))}
          </div>

          {!articles.loading && !filtered.length && (
            <EmptyState title={t('common.noResults')} note={isFa ? 'جست‌وجو یا دسته‌بندی دیگری را امتحان کنید.' : 'Try another search term or category.'} />
          )}
        </div>
      </section>

      <section className="section border-t border-white/[0.06] bg-panel/40">
        <div className="container-page">
          <SectionHead align="start" label={t('hub.categories')} title={isFa ? 'کاوش بر اساس موضوع' : 'Explore by topic'} />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, index) => (
              <Reveal key={category.id} delay={Math.min(index, 6) * 50}>
                <CategoryCard category={category} count={counts[category.slug] || 0} />
              </Reveal>
            ))}
          </div>
          <div className="mt-8 flex justify-center">
            <Link to={l(kind === 'neuroscience' ? '/medicine' : '/neuroscience')} className="btn-ghost">
              {kind === 'neuroscience' ? t('nav.medicine') : t('nav.neuroscience')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
