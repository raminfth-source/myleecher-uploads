import React, { useEffect, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { adminRequest } from '../lib/api';
import { FieldGrid } from './fields';
import type { Field } from './resources';

export default function SingletonForm({
  name,
  title,
  description,
  fields,
  mode = 'singleton',
}: {
  name: string;
  title: string;
  description: string;
  fields: Field[];
  mode?: 'singleton' | 'settings';
}) {
  const [values, setValues] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const path = mode === 'settings' ? '/admin/settings' : `/admin/singleton/${name}`;

  useEffect(() => {
    setLoading(true);
    adminRequest(path)
      .then((data) => setValues(data || {}))
      .catch((loadError) => setError(loadError?.message || 'Could not load'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  const save = async () => {
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const payload = await adminRequest(path, { method: 'PUT', body: JSON.stringify(values) });
      setValues(payload || values);
      setMessage('Saved — the public site now reflects these changes.');
      setTimeout(() => setMessage(''), 4000);
    } catch (saveError: any) {
      setError(saveError?.message || 'Could not save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold tracking-[-0.01em] text-ink">{title}</h1>
          <p className="mt-1 max-w-xl text-[12.5px] leading-relaxed text-muted">{description}</p>
        </div>
        <button type="button" onClick={save} disabled={saving || loading} className="btn-primary !py-2 text-[12.5px]">
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
          Save changes
        </button>
      </div>

      {message && (
        <p className="mb-4 rounded-lg border border-emerald-400/25 bg-emerald-400/[0.07] px-3 py-2 text-[12px] text-emerald-200">{message}</p>
      )}
      {error && (
        <p className="mb-4 rounded-lg border border-red-400/25 bg-red-400/[0.07] px-3 py-2 text-[12px] text-red-200">{error}</p>
      )}

      <div className="card p-5">
        {loading ? (
          <div className="grid place-items-center py-16">
            <Loader2 className="h-5 w-5 animate-spin text-muted" />
          </div>
        ) : (
          <FieldGrid
            fields={fields}
            values={values}
            onChange={(key, value) => setValues((prev) => ({ ...prev, [key]: value }))}
          />
        )}
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-muted/50">
        Only publish verified professional information. Empty fields render as “—” or are hidden, never estimated.
      </p>
    </div>
  );
}
