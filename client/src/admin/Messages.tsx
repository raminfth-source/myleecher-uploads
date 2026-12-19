import React, { useEffect, useState } from 'react';
import { Archive, Check, Loader2, Mail, Trash2 } from 'lucide-react';
import { adminRequest } from '../lib/api';
import { cn } from '../components/ui';

export default function Messages() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any | null>(null);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const data = (await adminRequest('/admin/messages')) as any[];
      setRows(data);
      setSelected((prev) => (prev ? data.find((row) => row.id === prev.id) || null : data[0] || null));
    } catch (loadError: any) {
      setError(loadError?.message || 'Could not load messages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const setStatus = async (id: number, status: string) => {
    try {
      await adminRequest(`/admin/messages/${id}`, { method: 'PUT', body: JSON.stringify({ status }) });
      setRows((prev) => prev.map((row) => (row.id === id ? { ...row, status } : row)));
      setSelected((prev: any) => (prev && prev.id === id ? { ...prev, status } : prev));
    } catch (statusError: any) {
      setError(statusError?.message || 'Could not update');
    }
  };

  const remove = async (id: number) => {
    try {
      await adminRequest(`/admin/messages/${id}`, { method: 'DELETE' });
      setRows((prev) => prev.filter((row) => row.id !== id));
      setSelected(null);
    } catch (deleteError: any) {
      setError(deleteError?.message || 'Could not delete');
    }
  };

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-[20px] font-semibold tracking-[-0.01em] text-ink">Contact inquiries</h1>
        <p className="mt-1 text-[12.5px] text-muted">Messages submitted through the public contact form.</p>
      </div>

      {error && <p className="mb-3 rounded-lg border border-red-400/25 bg-red-400/[0.07] px-3 py-2 text-[12px] text-red-200">{error}</p>}

      <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
        <div className="card max-h-[70vh] overflow-y-auto">
          {loading && (
            <div className="grid place-items-center py-16">
              <Loader2 className="h-5 w-5 animate-spin text-muted" />
            </div>
          )}
          {!loading && !rows.length && <p className="px-4 py-10 text-center text-[12.5px] text-muted/60">No messages yet.</p>}
          <ul className="divide-y divide-white/[0.06]">
            {rows.map((row) => (
              <li key={row.id}>
                <button
                  type="button"
                  onClick={() => setSelected(row)}
                  className={cn(
                    'w-full px-4 py-3 text-start transition hover:bg-white/[0.03]',
                    selected?.id === row.id && 'bg-accent/[0.06]',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[12.5px] font-medium text-ink">{row.subject || '(no subject)'}</p>
                    {row.status === 'new' && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />}
                  </div>
                  <p className="mt-0.5 truncate text-[11.5px] text-muted/70">{row.name} · {row.email}</p>
                  <p className="mt-1 text-[10.5px] uppercase tracking-[0.1em] text-muted/40">{row.category}</p>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="card p-5">
          {selected ? (
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.07] pb-4">
                <div>
                  <h2 className="text-[15px] font-semibold text-ink">{selected.subject || '(no subject)'}</h2>
                  <p className="mt-1 text-[12px] text-muted">
                    {selected.name} · <a href={`mailto:${selected.email}`} className="text-accent hover:underline">{selected.email}</a>
                  </p>
                  <p className="mt-1 text-[11px] text-muted/50">
                    {new Date(selected.created_at).toLocaleString()} · {selected.category} · {selected.status}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setStatus(selected.id, 'read')}
                    className="btn-ghost !px-2.5 !py-1.5 text-[11.5px]"
                    title="Mark as read"
                  >
                    <Check className="h-3.5 w-3.5" /> Read
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus(selected.id, 'archived')}
                    className="btn-ghost !px-2.5 !py-1.5 text-[11.5px]"
                    title="Archive"
                  >
                    <Archive className="h-3.5 w-3.5" /> Archive
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(selected.id)}
                    className="grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-red-500/10 hover:text-red-300"
                    title="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-line text-[13px] leading-[1.85] text-[#C7D5E6]">{selected.message}</p>

              <a href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject || '')}`} className="btn-primary mt-6 !py-2 text-[12px]">
                <Mail className="h-3.5 w-3.5" /> Reply by email
              </a>
            </div>
          ) : (
            <p className="py-16 text-center text-[12.5px] text-muted/60">Select a message to read it.</p>
          )}
        </div>
      </div>
    </div>
  );
}
