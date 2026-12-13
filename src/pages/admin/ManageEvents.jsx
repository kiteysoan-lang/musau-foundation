import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { deleteImageByUrl, supabase, uploadImage } from '../../lib/supabaseClient';
import { errorMessage, formatDate, formatTime, isHttpUrl, toLocalInput } from '../../lib/utils';
import { getPushNotificationMessage, notifyPublishedContent } from '../../lib/pushNotifications';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import ImageUploader from '../../components/ImageUploader';
import { EmptyState, ErrorBox, Spinner } from '../../components/Spinner';

const emptyForm = { title: '', description: '', location: '', starts_at: '', ends_at: '', link_url: '', published: true };

export default function ManageEvents() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [selectedImageUrl, setSelectedImageUrl] = useState(null);
  const [imageRemoved, setImageRemoved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data, error: err } = await supabase.from('events').select('*').order('starts_at', { ascending: false });
      if (err) throw err;
      setItems(data || []);
    } catch (e) {
      setError(errorMessage(e, 'Impossible de charger les événements. La migration 004_events_videos.sql a-t-elle été exécutée ?'));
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

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFile(null);
    setSelectedImageUrl(null);
    setImageRemoved(false);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (ev) => {
    setEditing(ev);
    setForm({
      title: ev.title,
      description: ev.description || '',
      location: ev.location || '',
      starts_at: toLocalInput(ev.starts_at),
      ends_at: toLocalInput(ev.ends_at),
      link_url: ev.link_url || '',
      published: ev.published,
    });
    setFile(null);
    setSelectedImageUrl(null);
    setImageRemoved(false);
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

  const onSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (form.title.trim().length < 3) return setFormError('Le titre doit contenir au moins 3 caractères.');
    if (!form.starts_at) return setFormError("Indiquez la date et l'heure de début.");
    if (form.ends_at && new Date(form.ends_at) < new Date(form.starts_at)) return setFormError('La fin doit être postérieure au début.');
    if (form.link_url.trim() && !isHttpUrl(form.link_url)) return setFormError('Le lien doit commencer par https://');

    setSaving(true);
    try {
      const oldUrl = editing?.image_url || null;
      let image_url = oldUrl;
      let eventId = editing?.id;
      if (file) image_url = await uploadImage(file, 'events');
      else if (selectedImageUrl) image_url = selectedImageUrl;
      else if (imageRemoved) image_url = null;

      const payload = {
        title: form.title.trim(),
        description: form.description.trim() || null,
        location: form.location.trim() || null,
        starts_at: new Date(form.starts_at).toISOString(),
        ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : null,
        link_url: form.link_url.trim() || null,
        published: form.published,
        image_url,
      };

      if (editing) {
        const { error: err } = await supabase.from('events').update(payload).eq('id', editing.id);
        if (err) throw err;
        if (oldUrl && oldUrl !== image_url) await deleteImageByUrl(oldUrl);
      } else {
        const { data, error: err } = await supabase.from('events')
          .insert({ ...payload, created_by: user?.id })
          .select('id')
          .single();
        if (err) throw err;
        eventId = data.id;
      }
      const becamePublished = payload.published && (!editing || !editing.published);
      const notificationMessage = becamePublished
        ? ` ${getPushNotificationMessage(await notifyPublishedContent('event', eventId))}`
        : '';
      setNotice(`${editing ? 'Événement modifié.' : 'Événement ajouté.'}${notificationMessage}`);
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormError(errorMessage(err, "L'événement n'a pas pu être enregistré."));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const { error: err } = await supabase.from('events').delete().eq('id', toDelete.id);
      if (err) throw err;
      await deleteImageByUrl(toDelete.image_url);
      setItems((list) => list.filter((x) => x.id !== toDelete.id));
      setNotice('Événement supprimé.');
    } catch (err) {
      setError(errorMessage(err, 'Suppression impossible.'));
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  const isUpcoming = (ev) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(ev.ends_at || ev.starts_at).getTime() >= today.getTime();
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-navy-800">Événements</h1>
          <p className="mt-1 text-sm text-slate-600">Programmez les rendez-vous à venir affichés sur le site.</p>
        </div>
        <button onClick={openCreate} className="btn-primary"><Plus className="h-4 w-4" aria-hidden="true" /> Ajouter un événement</button>
      </div>

      {notice && <p className="mt-4 rounded-lg bg-navy-50 p-3 text-sm text-navy-800" role="status">{notice}</p>}
      <div className="mt-6">
        {loading && <Spinner />}
        {!loading && error && <ErrorBox message={error} onRetry={load} />}
        {!loading && !error && items.length === 0 && (
          <EmptyState title="Aucun événement" text="Ajoutez le premier rendez-vous de la fondation.">
            <button onClick={openCreate} className="btn-primary">Ajouter un événement</button>
          </EmptyState>
        )}
        {!loading && !error && items.length > 0 && (
          <div className="overflow-x-auto rounded-2xl bg-white">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-mist text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Événement</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Lieu</th>
                  <th className="px-4 py-3 font-semibold">Statut</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((ev) => (
                  <tr key={ev.id}>
                    <td className="px-4 py-3 font-semibold text-ink">{ev.title}</td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(ev.starts_at)} · {formatTime(ev.starts_at)}</td>
                    <td className="px-4 py-3 text-slate-600">{ev.location || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${!ev.published ? 'bg-slate-200 text-slate-700' : isUpcoming(ev) ? 'bg-sun-100 text-sun-600' : 'bg-navy-100 text-navy-800'}`}>
                        {!ev.published ? 'Brouillon' : isUpcoming(ev) ? 'À venir' : 'Passé'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => openEdit(ev)} className="rounded-md p-2 text-navy-700 hover:bg-navy-50" aria-label={`Modifier ${ev.title}`}><Pencil className="h-4 w-4" /></button>
                        <button onClick={() => setToDelete(ev)} className="rounded-md p-2 text-red-600 hover:bg-red-50" aria-label={`Supprimer ${ev.title}`}><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modalOpen} title={editing ? "Modifier l'événement" : 'Ajouter un événement'} onClose={closeModal} wide>
        <form onSubmit={onSubmit} className="space-y-5" noValidate>
          <div>
            <label htmlFor="title" className="label">Titre</label>
            <input id="title" name="title" className="input" value={form.title} onChange={onChange} maxLength={160} required />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="starts_at" className="label">Début</label>
              <input id="starts_at" name="starts_at" type="datetime-local" className="input" value={form.starts_at} onChange={onChange} required />
            </div>
            <div>
              <label htmlFor="ends_at" className="label">Fin (facultatif)</label>
              <input id="ends_at" name="ends_at" type="datetime-local" className="input" value={form.ends_at} onChange={onChange} />
            </div>
          </div>
          <div>
            <label htmlFor="location" className="label">Lieu</label>
            <input id="location" name="location" className="input" value={form.location} onChange={onChange} maxLength={160} />
          </div>
          <div>
            <label htmlFor="description" className="label">Description</label>
            <textarea id="description" name="description" rows={5} className="input" value={form.description} onChange={onChange} />
          </div>
          <div>
            <label htmlFor="link_url" className="label">Lien d&apos;information ou d&apos;inscription (facultatif)</label>
            <input id="link_url" name="link_url" className="input" value={form.link_url} onChange={onChange} placeholder="https://…" />
          </div>
          <ImageUploader currentUrl={editing?.image_url} selectedUrl={selectedImageUrl} file={file} onFileChange={setFile} onUrlChange={setSelectedImageUrl} onKeep={() => setImageRemoved(false)} removed={imageRemoved} onRemove={() => setImageRemoved(true)} />
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input type="checkbox" name="published" checked={form.published} onChange={onChange} className="h-4 w-4 rounded border-slate-300" />
            Publié sur le site
          </label>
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
        title="Supprimer cet événement ?"
        message={`« ${toDelete?.title ?? ''} » sera définitivement supprimé.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
