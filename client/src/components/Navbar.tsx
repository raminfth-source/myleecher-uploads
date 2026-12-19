import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Download, Menu, X } from 'lucide-react';
import { persistLang, useLang } from '../lib/i18n';
import { useSite } from '../lib/site';
import { Logo, cn } from './ui';

const links = [
  ['/about', 'nav.about'],
  ['/neuroscience', 'nav.neuroscience'],
  ['/medicine', 'nav.medicine'],
  ['/research', 'nav.research'],
  ['/publications', 'nav.publications'],
  ['/business', 'nav.business'],
  ['/cv', 'nav.cv'],
  ['/contact', 'nav.contact'],
];

export function Navbar() {
  const { t, l, lang } = useLang();
  const { data } = useSite();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const base = location.pathname.replace(/^\/fa(?=\/|$)/, '') || '/';
  const isActive = (href: string) => (href === '/' ? base === '/' : base === href || base.startsWith(`${href}/`));

  const switchTo = (next: 'en' | 'fa') => {
    if (next === lang) return;
    persistLang(next);
    navigate(next === 'fa' ? (base === '/' ? '/fa' : `/fa${base}`) : base);
  };

  const profile = data?.profile;
  const cvUrl = lang === 'fa' ? profile?.cv_url_fa : profile?.cv_url_en;
  const cvHref = cvUrl || l('/cv/print');

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition duration-300',
          scrolled
            ? 'border-b border-white/[0.07] bg-midnight/85 backdrop-blur-xl'
            : 'border-b border-transparent bg-transparent',
        )}
      >
        <div className="container-page flex h-[68px] items-center justify-between gap-4">
          <Link to={l('/')} className="shrink-0" aria-label="Ramin Fathian — home">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-4 lg:flex xl:gap-6" aria-label="Main">
            <Link
              to={l('/')}
              className={cn('nav-link', isActive('/') && 'nav-link-active')}
            >
              {t('nav.home')}
              {isActive('/') && <span className="absolute inset-x-0 -bottom-0.5 mx-auto h-[2px] w-4 rounded-full bg-accent" />}
            </Link>
            {links.map(([href, key]) => (
              <Link
                key={href}
                to={l(href)}
                className={cn('nav-link', isActive(href) && 'nav-link-active')}
              >
                {t(key)}
                {isActive(href) && (
                  <span className="absolute inset-x-0 -bottom-0.5 mx-auto h-[2px] w-4 rounded-full bg-accent" />
                )}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="hidden items-center rounded-full border border-white/10 bg-white/[0.03] p-0.5 sm:flex">
              <button
                type="button"
                onClick={() => switchTo('en')}
                className={cn(
                  'rounded-full px-2.5 py-1 text-[11px] font-semibold transition',
                  lang === 'en' ? 'bg-accent/15 text-accent' : 'text-muted hover:text-ink',
                )}
                aria-pressed={lang === 'en'}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => switchTo('fa')}
                className={cn(
                  'rounded-full px-2.5 py-1 text-[11px] font-semibold transition',
                  lang === 'fa' ? 'bg-accent/15 text-accent' : 'text-muted hover:text-ink',
                )}
                aria-pressed={lang === 'fa'}
              >
                FA
              </button>
            </div>

            <a href={cvHref} className="btn-primary hidden !px-4 !py-2 text-[12.5px] xl:inline-flex" {...(cvUrl ? { target: '_blank', rel: 'noopener noreferrer' } : { target: '_blank', rel: 'noopener noreferrer' })}>
              <Download className="h-3.5 w-3.5" strokeWidth={2} />
              {t('cta.downloadCv')}
            </a>

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/[0.03] text-ink lg:hidden"
              aria-label={open ? t('common.close') : t('common.menu')}
              aria-expanded={open}
            >
              {open ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-40 bg-midnight/97 backdrop-blur-xl lg:hidden">
          <div className="container-page flex h-full flex-col pb-8 pt-[84px]">
            <nav className="flex flex-col divide-y divide-white/[0.06]" aria-label="Mobile">
              <Link to={l('/')} className={cn('py-3.5 text-[15px] font-medium', isActive('/') ? 'text-accent' : 'text-ink')}>
                {t('nav.home')}
              </Link>
              {links.map(([href, key]) => (
                <Link
                  key={href}
                  to={l(href)}
                  className={cn('py-3.5 text-[15px] font-medium', isActive(href) ? 'text-accent' : 'text-ink')}
                >
                  {t(key)}
                </Link>
              ))}
            </nav>

            <div className="mt-auto space-y-3 pt-8">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => switchTo('en')}
                  className={cn('flex-1 rounded-xl border px-3 py-2.5 text-[13px] font-semibold', lang === 'en' ? 'border-accent/40 bg-accent/10 text-accent' : 'border-white/10 text-muted')}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => switchTo('fa')}
                  className={cn('flex-1 rounded-xl border px-3 py-2.5 text-[13px] font-semibold', lang === 'fa' ? 'border-accent/40 bg-accent/10 text-accent' : 'border-white/10 text-muted')}
                >
                  فارسی
                </button>
              </div>
              <a href={cvHref} target="_blank" rel="noopener noreferrer" className="btn-primary w-full">
                <Download className="h-4 w-4" />
                {t('cta.downloadCv')}
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
