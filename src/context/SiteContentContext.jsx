import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { resolveSection } from '../lib/defaultContent';
import { errorMessage } from '../lib/utils';

const SiteContentContext = createContext(null);

/** Charge une seule fois toutes les rubriques éditables et les met à disposition du site. */
export function SiteContentProvider({ children }) {
  const [rows, setRows] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const { data, error: err } = await supabase.from('site_content').select('*');
      if (err) throw err;
      const map = {};
      (data || []).forEach((r) => {
        map[r.key] = r;
      });
      setRows(map);
    } catch (e) {
      setError(errorMessage(e, 'Contenus temporairement indisponibles.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const get = useCallback((key) => resolveSection(key, rows[key]), [rows]);
  const setRow = useCallback((row) => setRows((r) => ({ ...r, [row.key]: row })), []);

  const value = useMemo(
    () => ({ rows, get, loading, error, reload: load, setRow }),
    [rows, get, loading, error, load, setRow]
  );

  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>;
}

export function useSiteStore() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) throw new Error('useSiteStore doit être utilisé dans <SiteContentProvider>');
  return ctx;
}
