import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiGet } from './api';

export type Bootstrap = {
  profile: any;
  researchAreas: any[];
  categories: any[];
  socialLinks: any[];
  settings: Record<string, string>;
  metrics: any;
};

type SiteCtx = {
  data: Bootstrap | null;
  loading: boolean;
  refresh: () => Promise<void>;
  categoriesFor: (kind: string) => any[];
  setting: (key: string, fallback?: string) => string;
};

const SiteContext = createContext<SiteCtx | null>(null);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Bootstrap | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const payload = await apiGet<Bootstrap>('/public/bootstrap', { fresh: true });
      setData(payload);
    } catch (error) {
      console.error('Failed to load site data', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const categoriesFor = useCallback(
    (kind: string) => (data?.categories || []).filter((c) => c.kind === kind),
    [data],
  );

  const setting = useCallback(
    (key: string, fallback = '') => (data?.settings?.[key] ?? fallback) || fallback,
    [data],
  );

  return (
    <SiteContext.Provider value={{ data, loading, refresh, categoriesFor, setting }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
}
