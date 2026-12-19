import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, Clock, FileText, Quote } from 'lucide-react';
import { useLang } from '../lib/i18n';
import { AreaIcon, SampleBadge, StatusPill, cn } from './ui';

function LangHint({ missing }: { missing: boolean }) {
  const { t, isFa } = useLang();
  if (!missing) return null;
  return (
    <span
      title={isFa ? t('article.notTranslated') : t('article.notTranslatedEn')}
      className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/40 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted"
    >
      {isFa ? 'EN' : 'FA'}
    </span>
  );
}

export function ArticleCard({ article, className }: { article: any; className?: string }) {
  const { l, pick, formatDate, t, isFa } = useLang();
  const title = pick(article.title_en, article.title_fa) || article.title_en || article.title_fa;
  const excerpt = pick(article.excerpt_en, article.excerpt_fa) || article.excerpt_en || article.excerpt_fa;
  const category = pick(article.category_name_en, article.category_name_fa);
  const missingTranslation = isFa ? !article.title_fa : !article.title_en;

  return (
    <Link
      to={l(`/${article.kind}/${article.slug}`)}
      className={cn('card card-hover group flex flex-col overflow-hidden', className)}
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-navy">
        {article.cover_url ? (
          <img
            src={article.cover_url}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-[1.04] group-hover:opacity-100"
          />
        ) : (
          <div className="h-full w-full bg-[radial-gradient(circle_at_30%_20%,rgba(32,213,245,0.18),transparent_60%)]" />
        )}
        <div className="image-veil" />
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-4">
          {category && <span className="chip-accent backdrop-blur">{category}</span>}
          <LangHint missing={missingTranslation} />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-[15.5px] font-semibold leading-snug text-ink transition group-hover:text-accent">
          {title}
        </h3>
        {excerpt && <p className="mt-2 line-clamp-3 text-[13.5px] leading-relaxed text-muted">{excerpt}</p>}
        <div className="mt-auto flex items-center gap-4 pt-4 text-[11.5px] text-muted/80">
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
        </div>
      </div>
    </Link>
  );
}

export function PublicationCard({ publication }: { publication: any }) {
  const { t, l, formatNumber } = useLang();
  const identifiers = [publication.doi && `DOI: ${publication.doi}`, publication.pmid && `PMID: ${publication.pmid}`].filter(Boolean);

  return (
    <Link
      to={l(`/publications/${publication.id}`)}
      className="card card-hover group flex flex-col gap-4 p-5 sm:flex-row sm:items-start"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/20 bg-accent/[0.07] text-accent">
        <FileText className="h-5 w-5" strokeWidth={1.6} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="chip">{publication.pub_type || 'Publication'}</span>
          {publication.year && <span className="text-[11.5px] font-medium text-muted">{publication.year}</span>}
          {publication.sample && <SampleBadge label={t('common.sample')} />}
        </div>
        <h3 className="text-[15px] font-semibold leading-snug text-ink transition group-hover:text-accent">
          {publication.title}
        </h3>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
          {publication.authors}
          {publication.journal ? ` · ${publication.journal}` : ''}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-muted/75">
          {identifiers.map((id) => (
            <span key={id} className="font-mono text-[11px]">{id}</span>
          ))}
          {!identifiers.length && <span>{t('pub.noIdentifiers')}</span>}
          {Number(publication.citations) > 0 && (
            <span className="inline-flex items-center gap-1 text-accent/80">
              <Quote className="h-3 w-3" /> {formatNumber(publication.citations)}
            </span>
          )}
        </div>
      </div>
      <ArrowUpRight className="hidden h-4 w-4 shrink-0 text-muted transition group-hover:text-accent sm:block" />
    </Link>
  );
}

export function ProjectCard({ project }: { project: any }) {
  const { l, pick, t } = useLang();
  const title = pick(project.title_en, project.title_fa);
  const summary = pick(project.summary_en, project.summary_fa);
  return (
    <Link to={l(`/research/${project.slug}`)} className="card card-hover group overflow-hidden">
      <div className="relative aspect-[16/9] overflow-hidden bg-navy">
        {project.image_url && (
          <img
            src={project.image_url}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover opacity-70 transition duration-500 group-hover:scale-[1.04] group-hover:opacity-90"
          />
        )}
        <div className="image-veil" />
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-4">
          <StatusPill status={project.status} />
          {project.sample && <SampleBadge label={t('common.sample')} />}
        </div>
      </div>
      <div className="p-5">
        <h3 className="text-[15.5px] font-semibold leading-snug text-ink transition group-hover:text-accent">{title}</h3>
        <p className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed text-muted">{summary}</p>
      </div>
    </Link>
  );
}

export function CategoryCard({ category, count }: { category: any; count?: number }) {
  const { l, pick, t } = useLang();
  return (
    <Link to={l(`/${category.kind}/category/${category.slug}`)} className="card card-hover group overflow-hidden">
      <div className="relative aspect-[16/10] overflow-hidden bg-navy">
        {category.image_url && (
          <img
            src={category.image_url}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover opacity-60 transition duration-500 group-hover:scale-[1.05] group-hover:opacity-85"
          />
        )}
        <div className="image-veil" />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <h3 className="text-[15px] font-semibold text-ink">{pick(category.name_en, category.name_fa)}</h3>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 p-4">
        <p className="line-clamp-2 text-[12.5px] leading-relaxed text-muted">
          {pick(category.description_en, category.description_fa)}
        </p>
        {typeof count === 'number' && (
          <span className="shrink-0 text-[11.5px] font-medium text-accent/80">
            {count} {t('hub.articles')}
          </span>
        )}
      </div>
    </Link>
  );
}

export function ServiceCard({ service }: { service: any }) {
  const { l, pick } = useLang();
  return (
    <Link to={l(`/business/${service.slug}`)} className="card card-hover group overflow-hidden">
      <div className="relative aspect-[16/9] overflow-hidden bg-navy">
        {service.image_url && (
          <img
            src={service.image_url}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover opacity-65 transition duration-500 group-hover:scale-[1.04] group-hover:opacity-85"
          />
        )}
        <div className="image-veil" />
      </div>
      <div className="p-5">
        <h3 className="text-[15.5px] font-semibold leading-snug text-ink transition group-hover:text-accent">
          {pick(service.title_en, service.title_fa)}
        </h3>
        <p className="mt-2 line-clamp-3 text-[13.5px] leading-relaxed text-muted">
          {pick(service.description_en, service.description_fa)}
        </p>
      </div>
    </Link>
  );
}

export function AreaCard({ area }: { area: any }) {
  const { pick } = useLang();
  return (
    <div className="card card-hover group flex flex-col gap-4 p-6">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-accent/25 bg-accent/[0.07] text-accent">
        <AreaIcon name={area.icon} />
      </div>
      <div>
        <h3 className="text-[15px] font-semibold text-ink">{pick(area.title_en, area.title_fa)}</h3>
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{pick(area.description_en, area.description_fa)}</p>
      </div>
      <ArrowUpRight className="mt-auto h-4 w-4 text-muted/50 transition group-hover:text-accent" />
    </div>
  );
}
