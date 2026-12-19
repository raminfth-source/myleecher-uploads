import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Check, Loader2, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { adminRequest } from '../lib/api';
import { RESOURCES } from './resources';
import { FieldGrid } from './fields';
import { cn } from '../components/ui';

function cell(value: any) {
  if (value === true) return 'Yes';
  if (value === false) return 'No';
  if (value === null || value === undefined || value === '') return '—';
  return String(value);
}

export default function ResourceManager() {
  const { resource } = useParams();
  const config = RESOURCES[resource || ''];
  const [rows, setRows] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  const load = async () => {
    if (!config) return;
    setLoading(true);
    try {
      const data = await adminRequest(`/admin/${config.key}`);
      setRows(data as any[]);
    } catch (loadError: any) {
      setError(loadError?.message || 'Could not load records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setEditing(null);
    setQuery('');
    setError('');
    load();
    adminRequest('/admin/categories')
      .then((data) => setCategories(data as any[]))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config?.key]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((row) =>
      Object.values(row).some((value) => value !== null && String(value).toLowerCase().includes(term)),
    );
  }, [rows, query]);

  if (!config) {
    return <p className="text-sm text-muted">Unknown section.</p>;
  }

  const startCreate = () => {
    const blank: Record<string, any> = {};
    config.fields.forEach((field) => {
      blank[field.name] = field.type === 'bool' ? false : field.type === 'number' ? '' : '';
    });
    if (config.key === 'articles') {
      blank.kind = 'neuroscience';
      blank.status = 'draft';
      blank.reading_minutes = 6;
      blank.author_en = 'Ramin Fathian';
      blank.author_fa = 'رامین فتحیان';
      blank.published_at = new Date().toISOString().slice(0, 10);
    }
    setEditing(blank);
    setError('');
  };

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    setError('');
    try {
      if (editing.id) {
        const updated = await adminRequest(`/admin/${config.key}/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(editing),
        });
        setRows((prev) => prev.map((row) => (row.id === (updated as any).id ? updated : row)));
      } else {
        const created = await adminRequest(`/admin/${config.key}`, {
          method: 'POST',
          body: JSON.stringify(editing),
        });
        setRows((prev) => [created as any, ...prev]);
      }
      setEditing(null);
      load();
    } catch (saveError: any) {
      setError(saveError?.message || 'Could not save');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: number) => {
    try {
      await adminRequest(`/admin/${config.key}/${id}`, { method: 'DELETE' });
      setRows((prev) => prev.filter((row) => row.id !== id));
      setConfirmDelete(null);
    } catch (deleteError: any) {
      setError(deleteError?.message || 'Could not delete');
    }
  };

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold tracking-[-0.01em] text-ink">{config.title}</h1>
          <p className="mt-1 max-w-xl text-[12.5px] leading-relaxed text-muted">{config.description}</p>
        </div>
        <button type="button" onClick={startCreate} className="btn-primary !py-2 text-[12.5px]">
          <Plus className="h-3.5 w-3.5" /> New entry
        </button>
      </div>

      <div className="card mb-4 flex items-center gap-2 px-3 py-2">
        <Search className="h-4 w-4 shrink-0 text-muted" strokeWidth={1.8} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Filter records…"
          className="w-full bg-transparent text-[12.5px] text-ink placeholder:text-muted/50 focus:outline-none"
        />
        <span className="shrink-0 text-[11px] text-muted/50">{filtered.length} records</span>
      </div>

      {error && !editing && (
        <p className="mb-3 rounded-lg border border-red-400/25 bg-red-400/[0.07] px-3 py-2 text-[12px] text-red-200">{error}</p>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-start text-[12.5px]">
            <thead>
              <tr className="border-b border-white/[0.07] bg-white/[0.02]">
                {config.columns.map((column) => (
                  <th key={column.name} className="px-4 py-2.5 text-start text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted/60">
                    {column.label}
                  </th>
                ))}
                <th className="px-4 py-2.5 text-end text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted/60">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={config.columns.length + 1} className="px-4 py-10 text-center text-muted">
                    <Loader2 className="mx-auto h-4 w-4 animate-spin" />
                  </td>
                </tr>
              )}
              {!loading &&
                filtered.map((row) => (
                  <tr key={row.id} className="border-b border-white/[0.04] transition hover:bg-white/[0.02]">
                    {config.columns.map((column) => (
                      <td key={column.name} className="max-w-[260px] truncate px-4 py-2.5 text-muted">
                        {column.name === 'status' ? (
                          <span
                            className={cn(
                              'inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium',
                              row.status === 'published'
                                ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300'
                                : 'border-amber-400/30 bg-amber-400/10 text-amber-300',
                            )}
                          >
                            {cell(row.status)}
                          </span>
                        ) : (
                          cell(row[column.name])
                        )}
                      </td>
                    ))}
                    <td className="px-4 py-2.5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditing({ ...row });
                            setError('');
                          }}
                          className="grid h-7 w-7 place-items-center rounded-md text-muted transition hover:bg-accent/10 hover:text-accent"
                          aria-label="Edit"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        {confirmDelete === row.id ? (
                          <span className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => remove(row.id)}
                              className="grid h-7 w-7 place-items-center rounded-md bg-red-500/15 text-red-300"
                              aria-label="Confirm delete"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDelete(null)}
                              className="grid h-7 w-7 place-items-center rounded-md text-muted hover:text-ink"
                              aria-label="Cancel delete"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(row.id)}
                            className="grid h-7 w-7 place-items-center rounded-md text-muted transition hover:bg-red-500/10 hover:text-red-300"
                            aria-label="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              {!loading && !filtered.length && (
                <tr>
                  <td colSpan={config.columns.length + 1} className="px-4 py-10 text-center text-[12.5px] text-muted/60">
                    No records yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="my-6 w-full max-w-3xl rounded-2xl border border-white/[0.08] bg-[#061324] shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 rounded-t-2xl border-b border-white/[0.07] bg-[#061324] px-5 py-3">
              <h2 className="text-[13px] font-semibold text-ink">
                {editing.id ? `Edit · ${config.title}` : `New · ${config.title}`}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="text-muted hover:text-ink" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[70vh] overflow-y-auto px-5 py-4">
              {error && (
                <p className="mb-3 rounded-lg border border-red-400/25 bg-red-400/[0.07] px-3 py-2 text-[12px] text-red-200">{error}</p>
              )}
              <FieldGrid
                fields={config.fields}
                values={editing}
                categories={categories}
                onChange={(name, value) => setEditing((prev: any) => ({ ...prev, [name]: value }))}
              />
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-white/[0.07] px-5 py-3">
              <p className="text-[11px] text-muted/50">
                {editing.id ? `Record #${editing.id}` : 'New record'}
              </p>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setEditing(null)} className="btn-ghost !py-2 text-[12.5px]">
                  Cancel
                </button>
                <button type="button" onClick={save} disabled={saving} className="btn-primary !py-2 text-[12.5px]">
                  {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
