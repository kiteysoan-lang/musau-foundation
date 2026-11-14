import { useCallback, useEffect, useMemo, useState } from 'react';
import { Mail, MailOpen, Reply, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { errorMessage, formatDate } from '../../lib/utils';
import ConfirmDialog from '../../components/ConfirmDialog';
import { EmptyState, ErrorBox, Spinner } from '../../components/Spinner';

const tabs = [
  { key: 'all', label: 'Tous' },
  { key: 'unread', label: 'Non lus' },
  { key: 'read', label: 'Traités' },
];

export default function ManageMessages() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('all');
  const [openId, setOpenId] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data, error: err } = await supabase.from('messages').select('*').order('created_at', { ascending: false });
      if (err) throw err;
      setItems(data || []);
    } catch (e) {
      setError(errorMessage(e, 'Impossible de charger les messages.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(() => {
    if (tab === 'unread') return items.filter((m) => !m.is_read);
    if (tab === 'read') return items.filter((m) => m.is_read);
    return items;
  }, [items, tab]);

  const unreadCount = items.filter((m) => !m.is_read).length;

  const setRead = async (msg, value) => {
    setBusyId(msg.id);
    try {
      const { error: err } = await supabase.from('messages').update({ is_read: value }).eq('id', msg.id);
      if (err) throw err;
      setItems((list) => list.map((m) => (m.id === msg.id ? { ...m, is_read: value } : m)));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusyId(null);
    }
  };

  const toggleOpen = (msg) => {
    const next = openId === msg.id ? null : msg.id;
    setOpenId(next);
    // Ouvrir un message non lu le marque automatiquement comme lu
    if (next && !msg.is_read) setRead(msg, true);
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const { error: err } = await supabase.from('messages').delete().eq('id', toDelete.id);
      if (err) throw err;
      setItems((list) => list.filter((m) => m.id !== toDelete.id));
      if (openId === toDelete.id) setOpenId(null);
    } catch (e) {
      setError(errorMessage(e, 'Suppression impossible.'));
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-extrabold text-navy-800">Messages</h1>
      <p className="mt-1 text-sm text-slate-600">
        Messages reçus via le formulaire de contact{unreadCount > 0 ? ` — ${unreadCount} non lu${unreadCount > 1 ? 's' : ''}` : ''}.
      </p>

      <div className="mt-5 flex flex-wrap gap-2" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${tab === t.key ? 'bg-navy-700 text-white' : 'bg-white text-slate-700 hover:bg-navy-100'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {loading && <Spinner />}
        {!loading && error && <ErrorBox message={error} onRetry={load} />}
        {!loading && !error && visible.length === 0 && (
          <EmptyState title="Aucun message" text="Les messages envoyés depuis la page Contact apparaîtront ici." />
        )}
        {!loading && visible.length > 0 && (
          <ul className="space-y-3">
            {visible.map((m) => {
              const isOpen = openId === m.id;
              return (
                <li key={m.id} className={`rounded-2xl bg-white ${m.is_read ? '' : 'ring-2 ring-sun-400'}`}>
                  <button
                    onClick={() => toggleOpen(m)}
                    className="flex w-full items-start gap-3 p-4 text-left"
                    aria-expanded={isOpen}
                  >
                    {m.is_read ? <MailOpen className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" /> : <Mail className="mt-0.5 h-5 w-5 shrink-0 text-sun-600" aria-hidden="true" />}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                        <p className={`truncate ${m.is_read ? 'text-slate-700' : 'font-bold text-ink'}`}>{m.name}</p>
                        <p className="text-xs text-slate-500">{formatDate(m.created_at, true)}</p>
                      </div>
                      <p className="truncate text-sm text-slate-600">{m.subject || 'Sans sujet'}</p>
                      {!isOpen && <p className="mt-1 line-clamp-1 text-sm text-slate-500">{m.message}</p>}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="border-t border-slate-100 px-4 pb-4 pt-3">
                      <p className="text-sm text-slate-500">
                        De <span className="font-semibold text-ink">{m.name}</span> — <a className="text-navy-700 underline" href={`mailto:${m.email}`}>{m.email}</a>
                      </p>
                      <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">{m.message}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <a
                          className="btn-outline !py-2"
                          href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || 'Votre message'}`)}`}
                        >
                          <Reply className="h-4 w-4" aria-hidden="true" /> Répondre
                        </a>
                        <button className="btn-outline !py-2" disabled={busyId === m.id} onClick={() => setRead(m, !m.is_read)}>
                          {m.is_read ? 'Marquer comme non lu' : 'Marquer comme traité'}
                        </button>
                        <button className="btn-danger !py-2" onClick={() => setToDelete(m)}>
                          <Trash2 className="h-4 w-4" aria-hidden="true" /> Supprimer
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Supprimer ce message ?"
        message={`Le message de ${toDelete?.name ?? ''} sera définitivement supprimé.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
