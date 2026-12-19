import React, { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Brain } from 'lucide-react';
import { LanguageProvider, persistLang, storedLang, useLang } from './lib/i18n';
import { SiteProvider, useSite } from './lib/site';
import { Layout } from './components/Layout';
import AdminApp from './admin/AdminApp';
import Home from './pages/Home';
import About from './pages/About';
import Hub from './pages/Hub';
import ArticlePage from './pages/ArticlePage';
import Research from './pages/Research';
import ResearchProject from './pages/ResearchProject';
import Publications from './pages/Publications';
import PublicationDetail from './pages/PublicationDetail';
import Business from './pages/Business';
import ServiceDetail from './pages/ServiceDetail';
import CV from './pages/CV';
import CVPrint from './pages/CVPrint';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';

let languageRestored = false;

function LangSync({ lang }: { lang: 'en' | 'fa' }) {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
    persistLang(lang);
  }, [lang]);

  useEffect(() => {
    if (languageRestored) return;
    languageRestored = true;
    if (lang === 'en' && storedLang() === 'fa') {
      const target = location.pathname === '/' ? '/fa' : `/fa${location.pathname}`;
      navigate(target, { replace: true });
    }
  }, [lang, location.pathname, navigate]);

  return null;
}

function SiteRoutes() {
  return (
    <Routes>
      <Route index element={<Home />} />
      <Route path="about" element={<About />} />
      <Route path="neuroscience" element={<Hub kind="neuroscience" />} />
      <Route path="neuroscience/category/:slug" element={<Hub kind="neuroscience" />} />
      <Route path="medicine" element={<Hub kind="medicine" />} />
      <Route path="medicine/category/:slug" element={<Hub kind="medicine" />} />
      <Route path="research" element={<Research />} />
      <Route path="research/:slug" element={<ResearchProject />} />
      <Route path="publications" element={<Publications />} />
      <Route path="publications/:id" element={<PublicationDetail />} />
      <Route path="business" element={<Business />} />
      <Route path="business/:slug" element={<ServiceDetail />} />
      <Route path="cv" element={<CV />} />
      <Route path="contact" element={<Contact />} />
      <Route path=":kind/:slug" element={<ArticlePage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function Shell({ lang }: { lang: 'en' | 'fa' }) {
  return (
    <LanguageProvider lang={lang}>
      <LangSync lang={lang} />
      <Layout>
        <SiteRoutes />
      </Layout>
    </LanguageProvider>
  );
}

function PrintShell({ lang }: { lang: 'en' | 'fa' }) {
  return (
    <LanguageProvider lang={lang}>
      <LangSync lang={lang} />
      <CVPrint />
    </LanguageProvider>
  );
}

function Splash() {
  return (
    <div className="grid min-h-screen place-items-center bg-midnight">
      <div className="flex flex-col items-center gap-4">
        <span className="grid h-12 w-12 animate-pulseSoft place-items-center rounded-2xl border border-accent/30 bg-accent/[0.08] text-accent">
          <Brain className="h-6 w-6" strokeWidth={1.6} />
        </span>
        <p className="text-[11px] uppercase tracking-[0.24em] text-muted/60">Ramin Fathian</p>
      </div>
    </div>
  );
}

function Root() {
  const { loading, data } = useSite();
  if (loading && !data) return <Splash />;

  return (
    <Routes>
      <Route path="/cv/print" element={<PrintShell lang="en" />} />
      <Route path="/fa/cv/print" element={<PrintShell lang="fa" />} />
      <Route path="/admin/*" element={<AdminApp />} />
      <Route path="/fa/admin/*" element={<Navigate to="/admin" replace />} />
      <Route path="/*" element={<Shell lang="en" />} />
      <Route path="/fa/*" element={<Shell lang="fa" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <SiteProvider>
      <Root />
    </SiteProvider>
  );
}
