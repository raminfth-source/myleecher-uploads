import { useEffect, useState } from 'react';

const cache = new Map<string, { at: number; data: unknown }>();
const TTL = 20_000;

export function clearApiCache() {
  cache.clear();
}

export async function apiGet<T = any>(path: string, options: { fresh?: boolean } = {}): Promise<T> {
  const cached = cache.get(path);
  if (!options.fresh && cached && Date.now() - cached.at < TTL) return cached.data as T;
  const response = await fetch(`/api${path}`);
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (body?.error) message = body.error;
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }
  const data = await response.json();
  cache.set(path, { at: Date.now(), data });
  return data as T;
}

export function useApi<T = any>(path: string | null) {
  const [state, setState] = useState<{ data: T | null; loading: boolean; error: string | null }>({
    data: null,
    loading: Boolean(path),
    error: null,
  });

  useEffect(() => {
    let alive = true;
    if (!path) {
      setState({ data: null, loading: false, error: null });
      return () => {
        alive = false;
      };
    }
    setState((prev) => ({ ...prev, loading: true, error: null }));
    apiGet<T>(path)
      .then((data) => alive && setState({ data, loading: false, error: null }))
      .catch((error) => alive && setState({ data: null, loading: false, error: error.message }));
    return () => {
      alive = false;
    };
  }, [path]);

  return state;
}

/* ---------------- admin session ---------------- */

const TOKEN_KEY = 'admin_token';

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
};

export const setToken = (token: string) => {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    /* ignore */
  }
};

export const clearToken = () => {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
};

export async function adminRequest<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${getToken()}`,
    ...((options.headers as Record<string, string>) || {}),
  };
  if (options.body && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  const response = await fetch(`/api${path}`, { ...options, headers });
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (body?.error) message = body.error;
    } catch {
      /* ignore */
    }
    if (response.status === 401) clearToken();
    throw new Error(message);
  }
  clearApiCache();
  return response.json();
}

export async function adminUpload(file: File) {
  const form = new FormData();
  form.append('file', file);
  return adminRequest('/admin/upload', { method: 'POST', body: form });
}
