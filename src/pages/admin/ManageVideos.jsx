import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Pencil, Plus, RefreshCw, Star, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { errorMessage, extractYouTubeId, formatDate } from '../../lib/utils';
import { useSiteStore } from '../../context/SiteContentContext';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import { EmptyState, ErrorBox, Spinner } from '../../components/Spinner';

const emptyForm = { url: '', title: '', description: '', category: 'Général', featured: false, published: true };

export default function ManageVideos() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { get } = useSiteStore();
  const channelId = (get('tv').channel_id || '').trim();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [syncing, setSyncing] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [fetchingTitle, setFetchingTitle] = useState(false);

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data, error: err } = await supabase
        .from('videos')
        .select('*')
        .order('published_at', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false });
      if (err) throw err;
      setItems(data || []);
    } catch (e) {
      setError(errorMessage(e, 'Impossible de charger les vidéos. La migration 004_events_videos.sql a-t-elle été exécutée ?'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Raccourci « + Nouveau » : /admin/xxx?new=1 ouvre directement le formulaire de création
  useEffect(() => {
    if (searchParams.get('new') === '1') {
      openCreate();
      setSearchParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sync = async () => {
    setNotice('');
    setError('');
    if (!channelId) {
      setError("Renseignez d'abord l'identifiant de la chaîne dans Contenus du site > Page Musau TV.");
      return;
    }
    setSyncing(true);
    try {
      const { data, error: err } = await supabase.functions.invoke('sync-youtube', { body: { channel_id: channelId } });
      if (err) {
        let msg = err.message;
        try {
          const body = await err.context.json();
          if (body?.error) msg = body.error;
        } catch {
          /* message générique conservé */
        }
        throw new Error(msg);
      }
      setNotice(`Synchronisation terminée : ${data.added} nouvelle(s) vidéo(s) sur ${data.total} lue(s).`);
      await load();
    } catch (e) {
      setError(errorMessage(e, 'Synchronisation impossible. La fonction sync-youtube est-elle déployée ?'));
    } finally {
      setSyncing(false);
    }
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (v) => {
    setEditing(v);
    setForm({
      url: v.youtube_id,
      title: v.title,
      description: v.description || '',
      category: v.category || 'Général',
      featured: v.featured,
      published: v.published,
    });
    setFormError('');
    setModalOpen(true);
  };

  const closeModal = useCallback(() => {
    if (!saving) setModalOpen(false);
  }, [saving]);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  // Tentative de récupération automatique du titre (oEmbed) ; sans effet si le navigateur la bloque
  const fetchTitle = async () => {
    const id = extractYouTubeId(form.url);
    if (!id || form.title.trim()) return;
    setFetchingTitle(true);
    try {
      const res = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}&format=json`);
      if (!res.ok) throw new Error('oembed');
      const json = await res.json();
      if (json?.title) setForm((f) => (f.title.trim() ? f : { ...f, title: json.title }));
    } catch {
      /* saisie manuelle du titre */
    } finally {
      setFetchingTitle(false);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const id = editing ? editing.youtube_id : extractYouTubeId(form.url);
    if (!id) return setFormError("Lien YouTube invalide. Collez l'adresse de la vidéo.");
    if (form.title.trim().length < 2) return setFormError('Indiquez le titre de la vidéo.');

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim() || null,
        category: form.category.trim() || 'Général',
        featured: form.featured,
        published: form.published,
      };
      if (editing) {
        const { error: err } = await supabase.from('videos').update(payload).eq('id', editing.id);
        if (err) throw err;
        setNotice('Vidéo modifiée.');
      } else {
        const { error: err } = await supabase
          .from('videos')
          .insert({ ...payload, youtube_id: id, source: 'manual', published_at: new Date().toISOString() });
        if (err) throw err;
        setNotice('Vidéo ajoutée.');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormError(errorMessage(err, "La vidéo n'a pas pu être enregistrée."));
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (v, field) => {
    try {
      const { error: err } = await supabase.from('videos').update({ [field]: !v[field] }).eq('id', v.id);
      if (err) throw err;
      setItems((list) => list.map((x) => (x.id === v.id ? { ...x, [field]: !x[field] } : x)));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const { error: err } = await supabase.from('videos').delete().eq('id', toDelete.id);
      if (err) throw err;
      setItems((list) => list.filter((x) => x.id !== toDelete.id));
      setNotice('Vidéo supprimée.');
    } catch (err) {
      setError(errorMessage(err, 'Suppression impossible.'));
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-navy-800">Musau TV</h1>
          <p className="mt-1 text-sm text-slate-600">
            Vidéos YouTube affichées sur le site. <Link to="/admin/contenus?section=tv" className="font-semibold text-navy-700 underline">Réglages de la chaîne</Link>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={sync} className="btn-outline" disabled={syncing}>
            {syncing ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <RefreshCw className="h-4 w-4" aria-hidden="true" />}
            {syncing ? 'Synchronisation…' : 'Synchroniser la chaîne'}
          </button>
          <button onClick={openCreate} className="btn-primary"><Plus className="h-4 w-4" aria-hidden="true" /> Ajouter une vidéo</button>
        </div>
      </div>

      {notice && <p className="mt-4 rounded-lg bg-navy-50 p-3 text-sm text-navy-800" role="status">{notice}</p>}
      <div className="mt-6">
        {loading && <Spinner />}
        {!loading && error && <ErrorBox message={error} onRetry={load} />}
        {!loading && !error && items.length === 0 && (
          <EmptyState title="Aucune vidéo" text="Synchronisez votre chaîne YouTube ou ajoutez une vidéo à partir de son lien.">
            <button onClick={openCreate} className="btn-primary">Ajouter une vidéo</button>
          </EmptyState>
        )}
        {!loading && items.length > 0 && (
          <div className="overflow-x-auto rounded-2xl bg-white">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-mist text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Vidéo</th>
                  <th className="px-4 py-3 font-semibold">Rangée</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((v) => (
                  <tr key={v.id} className={v.published ? '' : 'opacity-60'}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={`https://img.youtube.com/vi/${v.youtube_id}/default.jpg`} alt="" className="h-12 w-20 shrink-0 rounded bg-black object-contain" />
                        <div className="min-w-0">
                          <p className="line-clamp-2 font-semibold text-ink">{v.title}</p>
                          <p className="text-xs text-slate-500">{v.source === 'youtube' ? 'Importée de YouTube' : 'Ajoutée manuellement'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{v.category}</td>
                    <td className="px-4 py-3 text-slate-600">{v.published_at ? formatDate(v.published_at) : '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => toggle(v, 'featured')} className={`rounded-md p-2 hover:bg-mist ${v.featured ? 'text-sun-600' : 'text-slate-400'}`} aria-label={v.featured ? 'Retirer de la une' : 'Mettre à la une'} aria-pressed={v.featured}>
                          <Star className="h-4 w-4" fill={v.featured ? 'currentColor' : 'none'} />
                        </button>
                        <button onClick={() => toggle(v, 'published')} className="rounded-md p-2 text-slate-600 hover:bg-mist" aria-label={v.published ? 'Masquer la vidéo' : 'Afficher la vidéo'}>
                          {v.published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                        </button>
                        <button onClick={() => openEdit(v)} className="rounded-md p-2 text-navy-700 hover:bg-navy-50" aria-label={`Modifier ${v.title}`}><Pencil className="h-4 w-4" /></button>
                        <button onClick={() => setToDelete(v)} className="rounded-md p-2 text-red-600 hover:bg-red-50" aria-label={`Supprimer ${v.title}`}><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modalOpen} title={editing ? 'Modifier la vidéo' : 'Ajouter une vidéo'} onClose={closeModal}>
        <form onSubmit={onSubmit} className="space-y-5" noValidate>
          {!editing && (
            <div>
              <label htmlFor="url" className="label">Lien YouTube</label>
              <input id="url" name="url" className="input" value={form.url} onChange={onChange} onBlur={fetchTitle} placeholder="https://www.youtube.com/watch?v=…" required />
            </div>
          )}
          <div>
            <label htmlFor="title" className="label">Titre {fetchingTitle && <span className="text-xs text-slate-500">(recherche…)</span>}</label>
            <input id="title" name="title" className="input" value={form.title} onChange={onChange} maxLength={200} required />
          </div>
          <div>
            <label htmlFor="category" className="label">Rangée (catégorie)</label>
            <input id="category" name="category" className="input" value={form.category} onChange={onChange} maxLength={60} placeholder="Ex. Témoignages, Actions, Événements" />
            <p className="mt-1 text-xs text-slate-500">Les vidéos d'une même catégorie sont regroupées sur une rangée. « Général » n'ajoute pas de rangée.</p>
          </div>
          <div>
            <label htmlFor="description" className="label">Description</label>
            <textarea id="description" name="description" rows={4} className="input" value={form.description} onChange={onChange} />
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <input type="checkbox" name="featured" checked={form.featured} onChange={onChange} className="h-4 w-4 rounded border-slate-300" />
              Mettre à la une (grande bannière)
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <input type="checkbox" name="published" checked={form.published} onChange={onChange} className="h-4 w-4 rounded border-slate-300" />
              Visible sur le site
            </label>
          </div>
          {formError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{formError}</p>}
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button type="button" className="btn-outline" onClick={closeModal} disabled={saving}>Annuler</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {saving ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Supprimer cette vidéo ?"
        message={`« ${toDelete?.title ?? ''} » sera retirée du site (la vidéo reste sur YouTube).`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
