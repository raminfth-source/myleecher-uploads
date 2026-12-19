import React, { useRef, useState } from 'react';
import { ImageIcon, Loader2, Upload } from 'lucide-react';
import { adminUpload } from '../lib/api';
import type { Field } from './resources';

export function FieldInput({
  field,
  value,
  onChange,
  categories,
}: {
  field: Field;
  value: any;
  onChange: (value: any) => void;
  categories?: any[];
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const label = (
    <label htmlFor={field.name} className="field-label">
      {field.label}
    </label>
  );

  if (field.type === 'bool') {
    return (
      <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2.5">
        <input
          id={field.name}
          type="checkbox"
          checked={Boolean(value)}
          onChange={(event) => onChange(event.target.checked)}
          className="h-4 w-4 rounded border-white/20 bg-[#061324] accent-accent"
        />
        <span className="text-[12.5px] text-muted">{field.label}</span>
      </label>
    );
  }

  if (field.type === 'select') {
    const options = field.dynamic === 'categories' && categories ? categories : field.options || [];
    return (
      <div>
        {label}
        <select id={field.name} value={value ?? ''} onChange={(event) => onChange(event.target.value)} className="field">
          <option value="">—</option>
          {options.map((option: any) => (
            <option key={option.id ?? option.value} value={option.id ?? option.value}>
              {option.name_en ?? option.label}
              {option.kind ? ` · ${option.kind}` : ''}
            </option>
          ))}
        </select>
      </div>
    );
  }

  if (field.type === 'textarea') {
    return (
      <div>
        {label}
        <textarea
          id={field.name}
          value={value ?? ''}
          rows={field.rows || 4}
          onChange={(event) => onChange(event.target.value)}
          className="field resize-y font-normal"
        />
        {field.help && <p className="mt-1 text-[10.5px] text-muted/50">{field.help}</p>}
      </div>
    );
  }

  if (field.type === 'image') {
    return (
      <div>
        {label}
        <div className="flex items-start gap-3">
          <div className="grid h-16 w-24 shrink-0 place-items-center overflow-hidden rounded-lg border border-white/10 bg-[#061324]">
            {value ? (
              <img src={value} alt="" className="h-full w-full object-cover" />
            ) : (
              <ImageIcon className="h-5 w-5 text-muted/40" />
            )}
          </div>
          <div className="flex-1">
            <input
              id={field.name}
              value={value ?? ''}
              onChange={(event) => onChange(event.target.value)}
              placeholder="/images/… or an uploaded URL"
              className="field"
            />
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="btn-ghost !px-3 !py-1.5 text-[11.5px]"
                disabled={uploading}
              >
                {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                Upload
              </button>
              {value && (
                <button type="button" onClick={() => onChange('')} className="text-[11px] text-muted hover:text-red-300">
                  Remove
                </button>
              )}
              {error && <span className="text-[11px] text-red-300">{error}</span>}
            </div>
            <input
              ref={inputRef}
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                setUploading(true);
                setError('');
                try {
                  const media = await adminUpload(file);
                  onChange(media.url);
                } catch (uploadError: any) {
                  setError(uploadError?.message || 'Upload failed');
                } finally {
                  setUploading(false);
                  if (inputRef.current) inputRef.current.value = '';
                }
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  if (field.type === 'date') {
    return (
      <div>
        {label}
        <input
          id={field.name}
          type="date"
          value={value ? String(value).slice(0, 10) : ''}
          onChange={(event) => onChange(event.target.value)}
          className="field"
        />
      </div>
    );
  }

  return (
    <div>
      {label}
      <input
        id={field.name}
        type={field.type === 'number' ? 'number' : 'text'}
        value={value ?? ''}
        placeholder={field.placeholder}
        onChange={(event) => onChange(field.type === 'number' ? event.target.value : event.target.value)}
        className="field"
      />
      {field.help && <p className="mt-1 text-[10.5px] text-muted/50">{field.help}</p>}
    </div>
  );
}

export function FieldGrid({
  fields,
  values,
  onChange,
  categories,
}: {
  fields: Field[];
  values: Record<string, any>;
  onChange: (name: string, value: any) => void;
  categories?: any[];
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((field) => (
        <div key={field.name} className={field.full ? 'sm:col-span-2' : ''}>
          <FieldInput field={field} value={values[field.name]} onChange={(value) => onChange(field.name, value)} categories={categories} />
        </div>
      ))}
    </div>
  );
}
