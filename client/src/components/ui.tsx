import React, { useEffect, useRef } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  Brain,
  GraduationCap,
  Microscope,
  Network,
  Scan,
  Stethoscope,
} from 'lucide-react';

export const cn = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(' ');

export function Reveal({
  children,
  delay = 0,
  className = '',
  as: Tag = 'div',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: any;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver === 'undefined') {
      element.classList.add('is-visible');
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            element.classList.add('is-visible');
            observer.disconnect();
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={cn('reveal', className)} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  );
}

export function SectionHead({
  label,
  title,
  sub,
  align = 'center',
  action,
}: {
  label?: string;
  title: React.ReactNode;
  sub?: string;
  align?: 'center' | 'start';
  action?: React.ReactNode;
}) {
  const centered = align === 'center';
  return (
    <div
      className={cn(
        'flex flex-col gap-4',
        centered ? 'items-center text-center' : 'items-start text-start',
        action && !centered ? 'sm:flex-row sm:items-end sm:justify-between' : '',
      )}
    >
      <div className={cn('max-w-2xl', centered && 'mx-auto')}>
        {label && (
          <div className="mb-3 flex items-center gap-2">
            <span className="h-px w-6 bg-accent/50" />
            <span className="label">{label}</span>
          </div>
        )}
        <h2 className="h2 text-ink">{title}</h2>
        {sub && <p className="body-text mt-3">{sub}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="relative grid h-9 w-9 place-items-center rounded-xl border border-accent/30 bg-accent/[0.08]">
        <Brain className="h-[18px] w-[18px] text-accent" strokeWidth={1.6} />
      </span>
      {!compact && (
        <span className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
          Dr. Ramin Fathian
        </span>
      )}
    </span>
  );
}

const ICONS: Record<string, any> = {
  brain: Brain,
  scan: Scan,
  stethoscope: Stethoscope,
  graduation: GraduationCap,
  book: BookOpen,
  chart: BarChart3,
  microscope: Microscope,
  network: Network,
  activity: Activity,
};

export function AreaIcon({ name, className = 'h-5 w-5' }: { name?: string; className?: string }) {
  const Icon = ICONS[name || 'brain'] || Brain;
  return <Icon className={className} strokeWidth={1.6} />;
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-sm text-muted">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-accent/30 border-t-accent" />
      {label}
    </div>
  );
}

export function EmptyState({ title, note }: { title: string; note?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.015] px-6 py-12 text-center">
      <p className="text-sm font-medium text-ink/80">{title}</p>
      {note && <p className="mt-1.5 text-[13px] text-muted">{note}</p>}
    </div>
  );
}

export function SampleBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-amber-300">
      {label}
    </span>
  );
}

export function StatusPill({ status }: { status?: string }) {
  const value = (status || '').toLowerCase();
  const tone =
    value === 'published' || value === 'completed'
      ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300'
      : value === 'under review'
        ? 'border-amber-400/30 bg-amber-400/10 text-amber-300'
        : 'border-sci/30 bg-sci/10 text-sci';
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium', tone)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-[3px] w-full bg-white/[0.06]">
      <div className="h-full bg-gradient-to-r from-sci to-accent transition-[width] duration-150" style={{ width: `${value}%` }} />
    </div>
  );
}
