import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { errorMessage } from '../lib/utils';
import { useSiteContent } from '../hooks/useSiteContent';
import PageHeader from '../components/PageHeader';
import ProjectCard from '../components/ProjectCard';
import { EmptyState, ErrorBox, Spinner } from '../components/Spinner';

const filters = [
  { key: 'all', label: 'Tous' },
  { key: 'en_cours', label: 'En cours' },
  { key: 'realise', label: 'Réalisés' },
];

export default function Projects() {
  const { content: hd } = useSiteContent('headers');
  const [projects, setProjects] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data, error: err } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
      if (err) throw err;
      setProjects(data || []);
    } catch (e) {
      setError(errorMessage(e, 'Impossible de charger les projets.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(
    () => (filter === 'all' ? projects : projects.filter((p) => p.status === filter)),
    [projects, filter]
  );

  return (
    <>
      <PageHeader title={hd.projects_title} subtitle={hd.projects_subtitle} editSection="headers" />
      <section className="py-12">
        <div className="container-page">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filtrer les projets par statut">
            {filters.map((f) => (
              <button
                key={f.key}
                role="tab"
                aria-selected={filter === f.key}
                onClick={() => setFilter(f.key)}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                  filter === f.key ? 'bg-navy-700 text-white' : 'bg-mist text-slate-700 hover:bg-navy-100'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="mt-8">
            {loading && <Spinner />}
            {!loading && error && <ErrorBox message={error} onRetry={load} />}
            {!loading && !error && visible.length === 0 && (
              <EmptyState title="Aucun projet dans cette catégorie" text="Revenez bientôt ou choisissez un autre filtre." />
            )}
            {!loading && !error && visible.length > 0 && (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {visible.map((p) => <ProjectCard key={p.id} project={p} />)}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
