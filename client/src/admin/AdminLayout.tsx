import React, { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  BarChart3,
  BookOpen,
  Brain,
  Briefcase,
  ExternalLink,
  FileText,
  FlaskConical,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Link2,
  LogOut,
  Mail,
  Menu,
  Settings,
  Sparkles,
  Target,
  User,
  X,
} from 'lucide-react';
import { adminRequest, clearToken, getToken } from '../lib/api';
import { NAV_ITEMS } from './resources';
import { cn } from '../components/ui';

const ICONS: Record<string, any> = {
  layout: LayoutDashboard,
  user: User,
  file: FileText,
  book: BookOpen,
  chart: BarChart3,
  flask: FlaskConical,
  award: Award,
  sparkles: Sparkles,
  briefcase: Briefcase,
  layers: Layers,
  target: Target,
  link: Link2,
  image: ImageIcon,
  mail: Mail,
  settings: Settings,
};

export function Protected() {
  const [state, setState] = useState<'checking' | 'ok' | 'anon'>('checking');

  useEffect(() => {
    if (!getToken()) {
      setState('anon');
      return;
    }
    adminRequest('/auth/me')
      .then(() => setState('ok'))
      .catch(() => setState('anon'));
  }, []);

  if (state === 'checking') {
    return (
      <div className="grid min-h-screen place-items-center bg-midnight text-sm text-muted">
        <span className="inline-flex items-center gap-3">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-accent/30 border-t-accent" />
          Checking session…
        </span>
      </div>
    );
  }

  if (state === 'anon') return <Navigate to="/admin/login" replace />;
  return <Outlet />;
}

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const logout = () => {
    clearToken();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#040A15] text-ink">
      <aside
        className={cn(
          'fixed inset-y-0 start-0 z-40 w-[248px] border-e border-white/[0.07] bg-[#061324] transition-transform lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full rtl:translate-x-full lg:rtl:translate-x-0',
        )}
      >
        <div className="flex h-[60px] items-center justify-between border-b border-white/[0.07] px-4">
          <Link to="/admin" className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg border border-accent/30 bg-accent/[0.08] text-accent">
              <Brain className="h-4 w-4" strokeWidth={1.6} />
            </span>
            <span className="text-[13px] font-semibold">Content studio</span>
          </Link>
          <button type="button" onClick={() => setOpen(false)} className="text-muted lg:hidden" aria-label="Close menu">
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="h-[calc(100%-124px)] overflow-y-auto px-2 py-3">
          {NAV_ITEMS.map((item) => {
            const Icon = ICONS[item.icon] || LayoutDashboard;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/admin'}
                className={({ isActive }) =>
                  cn(
                    'mb-0.5 flex items-center gap-2.5 rounded-lg px-3 py-2 text-[12.5px] transition',
                    isActive ? 'bg-accent/10 text-accent' : 'text-muted hover:bg-white/[0.04] hover:text-ink',
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.7} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="absolute inset-x-0 bottom-0 border-t border-white/[0.07] p-3">
          <Link to="/" className="mb-1 flex items-center gap-2 rounded-lg px-3 py-2 text-[12px] text-muted hover:text-accent">
            <ExternalLink className="h-3.5 w-3.5" /> View website
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[12px] text-muted transition hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </button>
        </div>
      </aside>

      {open && <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setOpen(false)} />}

      <div className="lg:ps-[248px]">
        <header className="sticky top-0 z-20 flex h-[60px] items-center justify-between gap-3 border-b border-white/[0.07] bg-[#040A15]/90 px-4 backdrop-blur lg:px-6">
          <button type="button" onClick={() => setOpen(true)} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-ink lg:hidden" aria-label="Open menu">
            <Menu className="h-4 w-4" />
          </button>
          <p className="text-[12px] text-muted/60">
            Administrator dashboard · content changes publish immediately
          </p>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[10.5px] font-medium text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Authenticated
          </span>
        </header>

        <main className="px-4 py-6 lg:px-6 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
