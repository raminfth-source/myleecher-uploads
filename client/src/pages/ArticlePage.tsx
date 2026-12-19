import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Check, Clock, Info, Link2, List, Tag } from 'lucide-react';
import { useLang } from '../lib/i18n';
import { useSite } from '../lib/site';
import { useApi } from '../lib/api';
import { useSeo } from '../lib/seo';
import { extractHeadings, Markdown } from '../lib/markdown';
import { ArticleCard } from '../components/cards';
import { EmptyState, ProgressBar, Reveal } from '../components/ui';

export default function ArticlePage() {
  const { kind, slug } = useParams();
  const { t, l, pick, lang, isFa, formatDate } = useLang();
  const { data: site } = useSite();
  const { data, loading, error } = useApi<any>(`/public/articles/${kind}/${slug}`);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  const article = data?.article;
  const related = data?.related || [];

  const missingTranslation = article
    ? isFa
      ? !article.content_fa
      : !article.content_en
    : false;

  const content = article
    ? isFa
      ? article.content_fa || article.content_en || ''
      : article.content_en || article.content_fa || ''
    : '';

  const headings = useMemo(() => extractHeadings(content), [content]);

  useEffect(() => {
    const onScroll = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      const value = height > 0 ? (window.scrollY / height) * 100 : 0;
      setProgress(Math.min(100, Math.max(0, value)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [content]);

  const title = article ? pick(article.title_en, article.title_fa) || article.title_en || article.title_fa : '';
  const subtitle = article ? pick(article.subtitle_en, article.subtitle_fa) : '';
  const excerpt = article ? pick(article.excerpt_en, article.excerpt_fa) : '';
  const category = article ? pick(article.category_name_en, article.category_name_fa) : '';

  useSeo({
    title: article ? `${title} — ${pick(site?.profile?.full_name_en, site?.profile?.full_name_fa) || 'Ramin Fathian'}` : t('common.loading'),
    description: excerpt || subtitle,
    image: article?.cover_url,
    path: window.location.pathname,
    type: 'article',
    jsonLd: article
      ? {
          '@context': 'https://schema.org',
          '@type': 'ScholarlyArticle',
          headline: title,
          description: excerpt,
          image: article.cover_url ? `${window.location.origin}${article.cover_url}` : undefined,
          datePublished: article.published_at,
          dateModified: article.updated_at,
          inLanguage: lang,
          author: {
            '@type': 'Person',
            name: pick(site?.profile?.full_name_en, site?.profile?.full_name_fa),
          },
          publisher: { '@type': 'Person', name: pick(site?.profile?.full_name_en, site?.profile?.full_name_fa) },
          keywords: article.tags,
        }
      : undefined,
  });

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      /* ignore */
    }
  };

  if (loading) {
    return (
      <div className="container-page py-24 text-sm text-muted">{t('common.loading')}</div>
    );
  }

  if (error || !article) {
    return (
      <div className="container-page py-24">
        <EmptyState title={t('common.noResults')} note={error || undefined} />
        <div className="mt-6 flex justify-center">
          <Link to={l(kind === 'medicine' ? '/medicine' : '/neuroscience')} className="btn-ghost">
            {t('cta.backTo')} {kind === 'medicine' ? t('nav.medicine') : t('nav.neuroscience')}
          </Link>
        </div>
      </div>
    );
  }

  const tags = String(article.tags || '')
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);

  return (
    <article>
      <div className="fixed inset-x-0 top-[68px] z-30">
        <ProgressBar value={progress} />
      </div>

      <header className="relative overflow-hidden border-b border-white/[0.06]">
        <div aria-hidden className="absolute inset-0">
          {article.cover_url && (
            <img src={article.cover_url} alt="" className="h-full w-full object-cover opacity-25" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-midnight/85 via-midnight/92 to-midnight" />
        </div>
        <div className="container-page relative py-12 sm:py-16">
          <Link
            to={l(`/${article.kind}`)}
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted transition hover:text-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5 flip-x" />
            {t('cta.backTo')} {article.kind === 'medicine' ? t('nav.medicine') : t('nav.neuroscience')}
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {category && <span className="chip-accent">{category}</span>}
            {article.featured && <span className="chip">{isFa ? 'منتخب' : 'Featured'}</span>}
          </div>

          <h1 className="mt-4 max-w-3xl text-[clamp(1.8rem,4vw,2.9rem)] font-bold leading-[1.15] tracking-[-0.02em] text-ink">
            {title}
          </h1>
          {subtitle && <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">{subtitle}</p>}

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-[12px] text-muted/80">
            <span className="inline-flex items-center gap-1.5">
              {t('article.by')} {pick(article.author_en, article.author_fa) || pick(site?.profile?.full_name_en, site?.profile?.full_name_fa)}
            </span>
            {article.published_at && (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5" strokeWidth={1.6} />
                {formatDate(article.published_at)}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" strokeWidth={1.6} />
              {article.reading_minutes || 5} {t('common.minRead')}
            </span>
            {article.updated_at && (
              <span className="text-muted/60">
                {t('common.updated')}: {formatDate(article.updated_at)}
              </span>
            )}
          </div>
        </div>
      </header>

      <div className="container-page py-10 sm:py-14">
        {missingTranslation && (
          <div className="mb-8 flex items-start gap-3 rounded-xl border border-amber-400/25 bg-amber-400/[0.07] px-4 py-3">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" strokeWidth={1.8} />
            <p className="text-[12.5px] leading-relaxed text-amber-100/90">
              {isFa ? t('article.notTranslated') : t('article.notTranslatedEn')}
            </p>
          </div>
        )}

        {article.cover_url && (
          <div className="mb-10 overflow-hidden rounded-2xl border border-white/[0.08]">
            <img src={article.cover_url} alt={title} className="aspect-[21/9] w-full object-cover" loading="lazy" />
          </div>
        )}

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-14">
          <div className="min-w-0">
            <div className="[&_h2]:scroll-mt-28 [&_h3]:scroll-mt-28">
              <Markdown source={content} />
            </div>

            <div className="mt-12 rounded-xl border border-white/[0.07] bg-white/[0.015] px-4 py-3">
              <p className="text-[11.5px] leading-relaxed text-muted/70">{t('article.disclaimer')}</p>
            </div>

            {tags.length > 0 && (
              <div className="mt-8 flex flex-wrap items-center gap-2">
                <Tag className="h-3.5 w-3.5 text-muted/60" strokeWidth={1.8} />
                {tags.map((tag) => (
                  <span key={tag} className="chip">{tag}</span>
                ))}
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-6">
              <div className="flex items-center gap-3">
                <span className="text-[11px] uppercase tracking-[0.16em] text-muted/60">{t('common.share')}</span>
                <button type="button" onClick={copyLink} className="btn-ghost !px-3 !py-1.5 text-[12px]">
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
                  {copied ? t('common.copied') : t('common.share')}
                </button>
              </div>
              <Link to={l(`/${article.kind}`)} className="text-[12px] font-medium text-accent hover:underline">
                {t('cta.backTo')} {article.kind === 'medicine' ? t('nav.medicine') : t('nav.neuroscience')}
              </Link>
            </div>
          </div>

          <aside className="order-first lg:order-none">
            <div className="lg:sticky lg:top-24">
              {headings.length > 0 && (
                <div className="card p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <List className="h-3.5 w-3.5 text-accent/80" strokeWidth={1.8} />
                    <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted/70">
                      {t('common.contents')}
                    </h2>
                  </div>
                  <nav className="space-y-1.5">
                    {headings.map((heading) => (
                      <a
                        key={heading.id}
                        href={`#${heading.id}`}
                        onClick={(event) => {
                          event.preventDefault();
                          document.getElementById(heading.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                        className={`block text-[12.5px] leading-snug text-muted transition hover:text-accent ${
                          heading.level === 3 ? 'ps-3 text-[12px] text-muted/70' : ''
                        }`}
                      >
                        {heading.text}
                      </a>
                    ))}
                  </nav>
                </div>
              )}
              <div className="mt-4 rounded-xl border border-accent/20 bg-accent/[0.05] p-4">
                <p className="text-[11px] uppercase tracking-[0.16em] text-accent/70">{t('article.progress')}</p>
                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${progress}%` }} />
                </div>
                <p className="mt-2 text-[11px] text-muted/60">{Math.round(progress)}%</p>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section border-t border-white/[0.06] bg-panel/40">
          <div className="container-page">
            <h2 className="mb-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted/60">{t('common.related')}</h2>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {related.map((item, index) => (
                <Reveal key={item.id} delay={index * 60}>
                  <ArticleCard article={item} className="h-full" />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
