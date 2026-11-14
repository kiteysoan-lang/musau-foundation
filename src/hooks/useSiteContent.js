import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { DEFAULT_CONTENT } from '../lib/defaultContent';
import { errorMessage } from '../lib/utils';

/** Charge une section éditable (table site_content). Repli sur le contenu par défaut. */
export function useSiteContent(key) {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data, error: err } = await supabase.from('site_content').select('*').eq('key', key).maybeSingle();
      if (err) throw err;
      setContent(data || DEFAULT_CONTENT[key] || null);
    } catch (e) {
      setContent(DEFAULT_CONTENT[key] || null);
      setError(errorMessage(e, 'Contenu temporairement indisponible.'));
    } finally {
      setLoading(false);
    }
  }, [key]);

  useEffect(() => {
    load();
  }, [load]);

  return { content, loading, error, reload: load };
}
