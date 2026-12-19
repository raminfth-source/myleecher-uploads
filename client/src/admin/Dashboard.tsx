import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, FileText, FolderKanban, Mail, ScrollText, Send, Users } from 'lucide-react';
import { adminRequest } from '../lib/api';

const CARDS: Array<{ key: string; label: string; icon: any; to: string; tone: string }> = [
  { key: 'publishedArticles', label: 'Published articles', icon: FileText, to: '/admin/articles', tone: 'text-emerald-300' },
  { key: 'draftArticles', label: 'Drafts', icon: ScrollText, to: '/admin/articles', tone: 'text-amber-300' },
  { key: 'publications', label: 'Publications', icon: Users, to: '/admin/publications', tone: 'text-accent' },
  { key: 'projects', label: 'Research projects', icon: FolderKanban, to: '/admin/research-projects', tone: 'text-sci' },
  { key: 'services', label: 'Services', icon: Send, to: '/admin/services', tone: 'text-accent' },
  { key: 'newMessages', label: 'New inquiries', icon: Mail, to: '/admin/messages', tone: 'text-amber-300' },
];

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);

  useEffect(() => {
    adminRequest('/admin/stats').then(setStats).catch(() => {});
    adminRequest('/admin/messages')
      .then((rows: any[]) => setMessages(rows.slice(0, 4)))
      .catch(() => {});
  }, []);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-[20px] font-semibold tracking-[-0.01em] text-ink">Overview</h1>
        <p className="mt-1 text-[12.5px] text-muted">
          Everything on the public website is managed here. Changes are saved to the database immediately.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {CARDS.map((card) => (
          <Link key={card.key} to={card.to} className="card card-hover group p-5">
            <div className="flex items-start justify-between">
              <span className={`grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/[0.03] ${card.tone}`}>
                <card.icon className="h-4 w-4" strokeWidth={1.7} />
              </span>
              <ArrowUpRight className="h-4 w-4 text-muted/40 transition group-hover:text-accent" />
            </div>
            <p className="mt-4 text-[26px] font-bold leading-none text-ink">
              {stats ? stats[card.key] ?? 0 : '—'}
            </p>
            <p className="mt-1.5 text-[11.5px] uppercase tracking-[0.12em] text-muted/60">{card.label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted/60">Latest inquiries</h2>
            <Link to="/admin/messages" className="text-[11.5px] text-accent hover:underline">View all</Link>
          </div>
          {messages.length ? (
            <ul className="divide-y divide-white/[0.06]">
              {messages.map((message) => (
                <li key={message.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-medium text-ink">{message.subject || message.category}</p>
                    <p className="truncate text-[11.5px] text-muted/70">{message.name} · {message.email}</p>
                  </div>
                  <span className="shrink-0 rounded-full border border-white/10 px-2 py-0.5 text-[10px] text-muted/60">
                    {message.status}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-[12px] text-muted/50">No messages yet.</p>
          )}
        </div>

        <div className="card p-5">
          <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted/60">Publishing checklist</h2>
          <ul className="space-y-2.5 text-[12px] text-muted">
            <li>1. Update the profile and biography.</li>
            <li>2. Replace sample publications with verified records (DOI/PMID).</li>
            <li>3. Enter academic metrics from Google Scholar or ORCID.</li>
            <li>4. Add real CV entries and upload a CV PDF if you have one.</li>
            <li>5. Publish articles per language, independently.</li>
          </ul>
          <p className="mt-4 rounded-lg border border-amber-400/20 bg-amber-400/[0.05] px-3 py-2 text-[11px] leading-relaxed text-amber-100/70">
            Sample records are labelled on the public site. Remove the label only after replacing the data with verified information.
          </p>
        </div>
      </div>
    </div>
  );
}
