import React, { useEffect, useRef, useState } from 'react';
import { Copy, Loader2, Trash2, Upload } from 'lucide-react';
import { adminRequest, adminUpload } from '../lib/api';

export default function Media() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      setRows((await adminRequest('/admin/media')) as any[]);
    } catch (loadError: any) {
      setError(loadError?.message || 'Could not load media');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const upload = async (file: File) => {
    setUploading(true);
    setError('');
    try {
      const media = await adminUpload(file);
      setRows((prev) => [media as any, ...prev]);
    } catch (uploadError: any) {
      setError(uploadError?.message || 'Upload failed');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const remove = async (id: number) => {
    try {
      await adminRequest(`/admin/media/${id}`, { method: 'DELETE' });
      setRows((prev) => prev.filter((row) => row.id !== id));
    } catch (deleteError: any) {
      setError(deleteError?.message || 'Could not delete');
    }
  };

  const copy = async (row: any) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${row.url}`);
      setCopied(row.id);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      /* ignore */
    }
  };

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold tracking-[-0.01em] text-ink">Media library</h1>
          <p className="mt-1 text-[12.5px] text-muted">Images, scientific figures and PDF documents. Maximum 25 MB per file.</p>
        </div>
        <button type="button" onClick={() => inputRef.current?.click()} disabled={uploading} className="btn-primary !py-2 text-[12.5px]">
          {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
          Upload file
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*,application/pdf"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) upload(file);
          }}
        />
      </div>

      {error && <p className="mb-3 rounded-lg border border-red-400/25 bg-red-400/[0.07] px-3 py-2 text-[12px] text-red-200">{error}</p>}

      {loading ? (
        <div className="grid place-items-center py-16">
          <Loader2 className="h-5 w-5 animate-spin text-muted" />
        </div>
      ) : rows.length ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {rows.map((row) => (
            <div key={row.id} className="card overflow-hidden">
              <div className="grid h-32 place-items-center bg-[#061324]">
                {String(row.mime).startsWith('image/') ? (
                  <img src={row.url} alt={row.original_name} className="h-full w-full object-cover" loading="lazy" />
                ) : (
                  <span className="text-[11px] uppercase tracking-[0.14em] text-muted/60">PDF document</span>
                )}
              </div>
              <div className="p-3">
                <p className="truncate text-[11.5px] text-ink" title={row.original_name}>{row.original_name}</p>
                <p className="mt-0.5 text-[10.5px] text-muted/50">{Math.round((row.size || 0) / 1024)} KB</p>
                <div className="mt-2 flex items-center gap-1.5">
                  <button type="button" onClick={() => copy(row)} className="btn-ghost !px-2 !py-1 text-[10.5px]">
                    <Copy className="h-3 w-3" /> {copied === row.id ? 'Copied' : 'Copy URL'}
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(row.id)}
                    className="grid h-7 w-7 place-items-center rounded-md text-muted transition hover:bg-red-500/10 hover:text-red-300"
                    aria-label="Delete file"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card grid place-items-center py-16">
          <p className="text-[12.5px] text-muted/60">No files uploaded yet.</p>
        </div>
      )}
    </div>
  );
}
