import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, BookOpen, FileText, Github, Linkedin, Mail, Microscope, Globe } from 'lucide-react';
import { useLang } from '../lib/i18n';
import { useSite } from '../lib/site';
import { Logo } from './ui';

const SOCIAL_ICONS: Record<string, any> = {
  linkedin: Linkedin,
  github: Github,
  email: Mail,
  google_scholar: BookOpen,
  orcid: FileText,
  pubmed: Microscope,
  researchgate: Globe,
};

export function SocialRow({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const { data } = useSite();
  const links = (data?.socialLinks || []).filter((link) => link.url);
  const box = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  return (
    <div className="flex flex-wrap items-center gap-2">
      {links.map((link) => {
        const Icon = SOCIAL_ICONS[link.platform] || Globe;
        const external = !link.url.startsWith('mailto:');
        return (
          <a
            key={link.id || link.platform}
            href={link.url}
            aria-label={link.label || link.platform}
            {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className={`grid ${box} place-items-center rounded-lg border border-white/10 bg-white/[0.03] text-muted transition hover:border-accent/40 hover:bg-accent/10 hover:text-accent`}
          >
            <Icon className="h-4 w-4" strokeWidth={1.6} />
          </a>
        );
      })}
    </div>
  );
}

export function Footer() {
  const { t, l, pick } = useLang();
  const { data } = useSite();
  const profile = data?.profile;
  const year = new Date().getFullYear();

  const columns = [
    {
      title: t('footer.explore'),
      links: [
        ['/about', t('nav.about')],
        ['/neuroscience', t('nav.neuroscience')],
        ['/medicine', t('nav.medicine')],
        ['/research', t('nav.research')],
      ],
    },
    {
      title: t('nav.publications'),
      links: [
        ['/publications', t('nav.publications')],
        ['/business', t('nav.business')],
        ['/cv', t('nav.cv')],
        ['/contact', t('nav.contact')],
      ],
    },
  ];

  return (
    <footer className="relative mt-8 border-t border-white/[0.07] bg-[#040A15]">
      <div className="container-page py-14">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-muted">
              {pick(profile?.role_line_en, profile?.role_line_fa)}
            </p>
            <p className="mt-3 max-w-xs text-[12.5px] leading-relaxed text-muted/70">
              {pick(
                data?.settings?.footer_note_en,
                data?.settings?.footer_note_fa,
              )}
            </p>
            <div className="mt-5">
              <SocialRow size="sm" />
            </div>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted/60">{column.title}</h3>
              <ul className="space-y-2">
                {column.links.map(([href, label]) => (
                  <li key={href}>
                    <Link to={l(href)} className="text-[13px] text-muted transition hover:text-accent">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted/60">{t('footer.contact')}</h3>
            <a href={`mailto:${profile?.email || ''}`} className="text-[13px] text-muted transition hover:text-accent">
              {profile?.email}
            </a>
            <p className="mt-2 text-[12.5px] text-muted/70">{pick(profile?.location_en, profile?.location_fa)}</p>
            <Link to={l('/contact')} className="mt-4 inline-flex text-[12.5px] font-medium text-accent hover:underline">
              {t('cta.getInTouch')} →
            </Link>
          </div>
        </div>

        <div className="mt-10 rounded-xl border border-white/[0.06] bg-white/[0.015] px-4 py-3">
          <p className="text-[11.5px] leading-relaxed text-muted/60">
            <span className="font-semibold text-muted/80">{t('footer.disclaimer')}: </span>
            {pick(data?.settings?.disclaimer_en, data?.settings?.disclaimer_fa)}
          </p>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] pt-6 sm:flex-row">
          <p className="text-[12px] text-muted/60">
            © {year} {pick(profile?.full_name_en, profile?.full_name_fa) || 'Ramin Fathian'}. {t('footer.rights')}
          </p>
          <div className="flex items-center gap-4 text-[12px] text-muted/60">
            <Link to={l('/contact')} className="transition hover:text-accent">{t('nav.contact')}</Link>
            <Link to={l('/admin/login')} className="transition hover:text-accent">Admin</Link>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="grid h-8 w-8 place-items-center rounded-full border border-white/10 text-muted transition hover:border-accent/40 hover:text-accent"
              aria-label="Back to top"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
