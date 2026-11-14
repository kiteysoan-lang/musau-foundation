import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderKanban, Mail, MailOpen, Newspaper } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { errorMessage, formatDate } from '../../lib/utils';
import { ErrorBox, Spinner } from '../../components/Spinner';

export default function Dashboard() {
  const [stats, setStats] = useState({ projects: 0, posts: 0, unread: 0, total: 0 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [p, a, u, t, r] = await Promise.all([
        supabase.from('projects').select('id', { count: 'exact', head: true }),
        supabase.from('posts').select('id', { count: 'exact', head: true }),
        supabase.from('messages').select('id', { count: 'exact', head: true }).eq('is_read', false),
        supabase.from('messages').select('id', { count: 'exact', head: true }),
        supabase.from('messages').select('id, name, subject, is_read, created_at').order('created_at', { ascending: false }).limit(5),
      ]);
      [p, a, u, t, r].forEach((x) => {
        if (x.error) throw x.error;
      });
      setStats({ projects: p.count || 0, posts: a.count || 0, unread: u.count || 0, total: t.count || 0 });
      setRecent(r.data || []);
    } catch (e) {
      setError(errorMessage(e, 'Impossible de charger les statistiques.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const cards = [
    { label: 'Projets', value: stats.projects, icon: FolderKanban, to: '/admin/projets', tone: 'bg-navy-100 text-navy-700' },
    { label: 'Articles', value: stats.posts, icon: Newspaper, to: '/admin/actualites', tone: 'bg-sun-100 text-sun-600' },
    { label: 'Messages non lus', value: stats.unread, icon: Mail, to: '/admin/messages', tone: 'bg-red-100 text-red-700' },
    { label: 'Messages reçus', value: stats.total, icon: MailOpen, to: '/admin/messages', tone: 'bg-slate-200 text-slate-700' },
  ];

  return (
    <div>
      <h1 className="text-3xl font-extrabold text-navy-800">Tableau de bord</h1>
      <p className="mt-1 text-sm text-slate-600">Vue d'ensemble de l'activité du site.</p>

      <div className="mt-6">
        {loading && <Spinner />}
        {!loading && error && <ErrorBox message={error} onRetry={load} />}
      </div>

      {!loading && !error && (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map(({ label, value, icon: Icon, to, tone }) => (
              <Link key={label} to={to} className="rounded-2xl bg-white p-5 hover:ring-2 hover:ring-navy-200">
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${tone}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-4 font-display text-4xl font-extrabold text-ink">{value}</p>
                <p className="text-sm text-slate-600">{label}</p>
              </Link>
            ))}
          </div>

          <div className="mt-8 rounded-2xl bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-navy-800">Derniers messages</h2>
              <Link to="/admin/messages" className="text-sm font-semibold text-navy-700 hover:underline">Tout voir</Link>
            </div>
            {recent.length === 0 ? (
              <p className="mt-4 text-sm text-slate-600">Aucun message reçu pour l'instant.</p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {recent.map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className={`truncate text-sm ${m.is_read ? 'text-slate-700' : 'font-bold text-ink'}`}>{m.name}</p>
                      <p className="truncate text-xs text-slate-500">{m.subject || 'Sans sujet'}</p>
                    </div>
                    <span className="shrink-0 text-xs text-slate-500">{formatDate(m.created_at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}
