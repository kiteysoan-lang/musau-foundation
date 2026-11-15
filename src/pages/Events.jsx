import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { errorMessage } from '../lib/utils';
import { useSiteContent } from '../hooks/useSiteContent';
import PageHeader from '../components/PageHeader';
import EventCard from '../components/EventCard';
import { EmptyState, ErrorBox, Spinner } from '../components/Spinner';

export default function Events() {
  const { content: hd } = useSiteContent('headers');
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data, error: err } = await supabase.from('events').select('*').eq('published', true).order('starts_at', { ascending: true });
      if (err) throw err;
      setEvents(data || []);
    } catch (e) {
      setError(errorMessage(e, 'Impossible de charger les événements.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const { upcoming, past } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const limit = today.getTime();
    const up = [];
    const pa = [];
    events.forEach((e) => {
      const end = new Date(e.ends_at || e.starts_at).getTime();
      (end >= limit ? up : pa).push(e);
    });
    return { upcoming: up, past: pa.reverse() };
  }, [events]);

  return (
    <>
      <PageHeader title={hd.events_title} subtitle={hd.events_subtitle} editSection="headers" />
      <section className="bg-earth-100/60 py-12">
        <div className="container-page">
          {loading && <Spinner />}
          {!loading && error && <ErrorBox message={error} onRetry={load} />}
          {!loading && !error && upcoming.length === 0 && (
            <EmptyState title="Aucun événement programmé" text="Les prochains rendez-vous seront annoncés ici très bientôt." />
          )}
          {!loading && !error && upcoming.length > 0 && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {upcoming.map((ev) => <EventCard key={ev.id} event={ev} />)}
            </div>
          )}

          {!loading && !error && past.length > 0 && (
            <details className="mt-12 rounded-2xl bg-white/70 p-5">
              <summary className="cursor-pointer text-lg font-bold text-navy-800">Événements passés ({past.length})</summary>
              <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {past.map((ev) => <EventCard key={ev.id} event={ev} past />)}
              </div>
            </details>
          )}
        </div>
      </section>
    </>
  );
}
