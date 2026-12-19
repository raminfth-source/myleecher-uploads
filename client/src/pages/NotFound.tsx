import React from 'react';
import { Link } from 'react-router-dom';
import { Brain } from 'lucide-react';
import { useLang } from '../lib/i18n';

export default function NotFound() {
  const { t, l } = useLang();
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl border border-accent/25 bg-accent/[0.07] text-accent">
        <Brain className="h-6 w-6" strokeWidth={1.6} />
      </span>
      <p className="mt-6 text-[64px] font-bold leading-none text-ink/10">404</p>
      <h1 className="mt-2 text-xl font-semibold text-ink">{t('common.notFound')}</h1>
      <Link to={l('/')} className="btn-primary mt-6">
        {t('common.goHome')}
      </Link>
    </div>
  );
}
