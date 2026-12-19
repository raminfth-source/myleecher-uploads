import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import { useLang } from '../lib/i18n';
import { useSite } from '../lib/site';
import { useApi } from '../lib/api';

const KINDS: Array<[string, string]> = [
  ['education', 'cv.education'],
  ['training', 'cv.training'],
  ['research', 'cv.researchExp'],
  ['clinical', 'cv.clinical'],
  ['teaching', 'cv.teaching'],
  ['coaching', 'cv.coaching'],
  ['certification', 'cv.certifications'],
  ['award', 'cv.awards'],
  ['conference', 'cv.conferences'],
  ['membership', 'cv.memberships'],
];

const SKILL_GROUPS: Array<[string, string, string]> = [
  ['medical', 'Medical & Scientific', 'پزشکی و علمی'],
  ['research', 'Research', 'پژوهش'],
  ['technical', 'Technical', 'فنی'],
  ['business', 'Business & Education', 'کسب‌وکار و آموزش'],
];

export default function CVPrint() {
  const { t, l, pick, lang, isFa } = useLang();
  const { data: site } = useSite();
  const { data, loading } = useApi<any>('/public/cv');

  const profile = data?.profile || site?.profile;
  const entries = data?.entries || [];
  const skills = data?.skills || [];
  const publications = data?.publications || [];

  const summary = String(pick(profile?.bio_long_en, profile?.bio_long_fa) || '')
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div dir={isFa ? 'rtl' : 'ltr'} className="min-h-screen bg-slate-100 py-8 print:bg-white print:py-0">
      <div className="no-print mx-auto mb-6 flex max-w-[820px] items-center justify-between px-4">
        <Link to={l('/cv')} className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-slate-600 hover:text-slate-900">
          <ArrowLeft className="h-3.5 w-3.5 flip-x" /> {t('cv.title')}
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-slate-800"
        >
          <Printer className="h-4 w-4" /> {t('cv.print')}
        </button>
      </div>

      <article className="print-doc mx-auto max-w-[820px] bg-white px-10 py-12 text-slate-800 shadow-xl print:shadow-none">
        {loading && !profile ? (
          <p className="text-sm text-slate-500">{t('common.loading')}</p>
        ) : (
          <>
            <header className="border-b-2 border-slate-900 pb-6">
              <h1 className="text-[30px] font-bold leading-tight tracking-tight text-slate-900">
                {pick(profile?.full_name_en, profile?.full_name_fa)}
              </h1>
              <p className="mt-1.5 text-[13.5px] font-medium text-slate-600">
                {pick(profile?.role_line_en, profile?.role_line_fa)}
              </p>
              <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-slate-500">
                {profile?.email && <span>{profile.email}</span>}
                {pick(profile?.location_en, profile?.location_fa) && (
                  <span>{pick(profile?.location_en, profile?.location_fa)}</span>
                )}
              </p>
            </header>

            {summary.length > 0 && (
              <section className="print-section mt-6">
                <h2 className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-900">{t('cv.summary')}</h2>
                {summary.map((paragraph, index) => (
                  <p key={index} className="mb-2 text-[11.5px] leading-[1.7] text-slate-700">{paragraph}</p>
                ))}
              </section>
            )}

            {KINDS.map(([kind, labelKey]) => {
              const items = entries.filter((entry) => entry.kind === kind);
              if (!items.length) return null;
              return (
                <section key={kind} className="print-section mt-6">
                  <h2 className="mb-2 border-b border-slate-200 pb-1 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-900">
                    {t(labelKey)}
                  </h2>
                  <div className="space-y-3">
                    {items.map((entry) => (
                      <div key={entry.id}>
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                          <h3 className="text-[12px] font-semibold text-slate-900">{pick(entry.title_en, entry.title_fa)}</h3>
                          {entry.period && <span className="text-[10.5px] font-medium text-slate-500">{entry.period}</span>}
                        </div>
                        <p className="text-[11px] text-slate-600">
                          {[pick(entry.org_en, entry.org_fa), pick(entry.location_en, entry.location_fa)].filter(Boolean).join(' · ')}
                        </p>
                        {pick(entry.description_en, entry.description_fa) && (
                          <p className="mt-0.5 text-[10.5px] leading-[1.6] text-slate-500">
                            {pick(entry.description_en, entry.description_fa)}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}

            <section className="print-section mt-6">
              <h2 className="mb-2 border-b border-slate-200 pb-1 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-900">
                {t('cv.interests')}
              </h2>
              <p className="text-[11px] leading-[1.7] text-slate-700">
                {(site?.researchAreas || []).map((area) => pick(area.title_en, area.title_fa)).join(' · ')}
              </p>
            </section>

            {publications.length > 0 && (
              <section className="print-section mt-6">
                <h2 className="mb-2 border-b border-slate-200 pb-1 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-900">
                  {t('cv.publications')}
                </h2>
                <ol className="list-decimal space-y-1.5 ps-5">
                  {publications.map((publication: any) => (
                    <li key={publication.id} className="text-[10.5px] leading-[1.6] text-slate-700">
                      {publication.authors} ({publication.year || 'n.d.'}). {publication.title}.{' '}
                      <span className="italic">{publication.journal}</span>
                      {publication.volume ? `, ${publication.volume}` : ''}
                      {publication.issue ? `(${publication.issue})` : ''}
                      {publication.pages ? `, ${publication.pages}` : ''}.
                      {publication.doi ? ` https://doi.org/${publication.doi}` : ''}
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <section className="print-section mt-6">
              <h2 className="mb-2 border-b border-slate-200 pb-1 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-900">
                {t('cv.skills')}
              </h2>
              <div className="space-y-1.5">
                {SKILL_GROUPS.map(([group, en, fa]) => {
                  const items = skills.filter((skill) => skill.group_name === group);
                  if (!items.length) return null;
                  return (
                    <p key={group} className="text-[10.5px] leading-[1.6] text-slate-700">
                      <span className="font-semibold text-slate-900">{isFa ? fa : en}: </span>
                      {items.map((skill) => pick(skill.name_en, skill.name_fa)).join(' · ')}
                    </p>
                  );
                })}
              </div>
            </section>

            <footer className="mt-8 border-t border-slate-200 pt-3">
              <p className="text-[9.5px] leading-relaxed text-slate-400">
                {pick(site?.settings?.disclaimer_en, site?.settings?.disclaimer_fa)}
              </p>
            </footer>
          </>
        )}
      </article>

      <p className="no-print mx-auto mt-5 max-w-[820px] px-4 text-center text-[11px] text-slate-500">
        {lang === 'fa'
          ? 'برای ذخیره به‌صورت PDF از گزینهٔ «چاپ» و سپس «ذخیره به‌صورت PDF» استفاده کنید.'
          : 'Use the print button, then choose “Save as PDF” in the print dialog.'}
      </p>
    </div>
  );
}
