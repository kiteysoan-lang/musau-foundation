import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { deleteImageByUrl, supabase, uploadImage } from '../../lib/supabaseClient';
import { errorMessage, formatDate, slugify } from '../../lib/utils';
import { getPushNotificationMessage, notifyPublishedContent } from '../../lib/pushNotifications';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import ImageUploader from '../../components/ImageUploader';
import { EmptyState, ErrorBox, Spinner } from '../../components/Spinner';

const emptyForm = { title: '', excerpt: '', content: '', published: true };

export default function ManageNews() {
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
  const [publishingId, setPublishingId] = useState(null);

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data, error: err } = await supabase.from('posts').select('*').order('created_at', { ascending: false });
      if (err) throw err;
      setItems(data || []);
    } catch (e) {
      setError(errorMessage(e, 'Impossible de charger les articles.'));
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

  const openEdit = (p) => {
    setEditing(p);
    setForm({ title: p.title, excerpt: p.excerpt || '', content: p.content, published: p.published });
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
    if (form.title.trim().length < 3 || form.title.trim().length > 30) {
      return setFormError('Le titre doit contenir entre 3 et 30 caractères.');
    }
    if (form.excerpt.trim().length > 80) {
      return setFormError("L’introduction ne peut pas dépasser 80 caractères.");
    }
    if (form.content.trim().length < 20) return setFormError("Le contenu de l'article est trop court.");

    setSaving(true);
    try {
      let image_url = editing?.image_url || null;
      const oldUrl = editing?.image_url || null;
      let postId = editing?.id;
      if (file) image_url = await uploadImage(file, 'posts');
      else if (selectedImageUrl) image_url = selectedImageUrl;
      else if (imageRemoved) image_url = null;

      // Slug : conservé en modification, généré (et rendu unique) à la création
      let slug = editing?.slug;
      if (!slug) slug = `${slugify(form.title)}-${Date.now().toString(36)}`;

      const payload = {
        title: form.title.trim(),
        slug,
        excerpt: form.excerpt.trim() || form.content.trim().slice(0, 80),
        content: form.content.trim(),
        published: form.published,
        image_url,
      };

      if (editing) {
        const { error: err } = await supabase.from('posts').update(payload).eq('id', editing.id);
        if (err) throw err;
        if (oldUrl && oldUrl !== image_url) await deleteImageByUrl(oldUrl);
      } else {
        const { data, error: err } = await supabase.from('posts')
          .insert({ ...payload, author_id: user?.id })
          .select('id')
          .single();
        if (err) throw err;
        postId = data.id;
      }
      const becamePublished = payload.published && (!editing || !editing.published);
      const notificationMessage = becamePublished
        ? ` ${getPushNotificationMessage(await notifyPublishedContent('post', postId))}`
        : '';
      setNotice(`${payload.published ? (editing ? 'Article modifié.' : 'Article publié.') : 'Article enregistré en brouillon.'}${notificationMessage}`);
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormError(errorMessage(err, "L'article n'a pas pu être enregistré."));
    } finally {
      setSaving(false);
    }
  };

  const togglePublished = async (post) => {
    if (publishingId) return;
    setPublishingId(post.id);
    try {
      const { error: err } = await supabase.from('posts').update({ published: !post.published }).eq('id', post.id);
      if (err) throw err;
      setItems((list) => list.map((p) => (p.id === post.id ? { ...p, published: !p.published } : p)));
      const notificationMessage = post.published
        ? ''
        : ` ${getPushNotificationMessage(await notifyPublishedContent('post', post.id))}`;
      setNotice(`${post.published ? 'Article passé en brouillon.' : 'Article publié.'}${notificationMessage}`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPublishingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const { error: err } = await supabase.from('posts').delete().eq('id', toDelete.id);
      if (err) throw err;
      await deleteImageByUrl(toDelete.image_url);
      setItems((list) => list.filter((p) => p.id !== toDelete.id));
      setNotice('Article supprimé.');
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
          <h1 className="text-3xl font-extrabold text-navy-800">Actualités</h1>
          <p className="mt-1 text-sm text-slate-600">Rédigez et gérez les articles du site.</p>
        </div>
        <button onClick={openCreate} className="btn-primary"><Plus className="h-4 w-4" aria-hidden="true" /> Rédiger un article</button>
      </div>

      {notice && <p className="mt-4 rounded-lg bg-navy-50 p-3 text-sm text-navy-800" role="status">{notice}</p>}
      <div className="mt-6">
        {loading && <Spinner />}
        {!loading && error && <ErrorBox message={error} onRetry={load} />}
        {!loading && !error && items.length === 0 && (
          <EmptyState title="Aucun article" text="Rédigez votre première actualité.">
            <button onClick={openCreate} className="btn-primary">Rédiger un article</button>
          </EmptyState>
        )}
        {!loading && !error && items.length > 0 && (
          <div className="overflow-x-auto rounded-2xl bg-white">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-mist text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Article</th>
                  <th className="px-4 py-3 font-semibold">Statut</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-16 shrink-0 overflow-hidden rounded-md bg-navy-50">
                          {p.image_url && <img src={p.image_url} alt="" className="h-full w-full object-contain p-0.5" />}
                        </div>
                        <span className="font-semibold text-ink">{p.title}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${p.published ? 'bg-navy-100 text-navy-800' : 'bg-slate-200 text-slate-700'}`}>
                        {p.published ? 'Publié' : 'Brouillon'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(p.created_at)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => togglePublished(p)} disabled={Boolean(publishingId)} className="rounded-md p-2 text-slate-600 hover:bg-mist disabled:opacity-50" aria-label={p.published ? `Dépublier ${p.title}` : `Publier ${p.title}`}>
                          {p.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                        <button onClick={() => openEdit(p)} className="rounded-md p-2 text-navy-700 hover:bg-navy-50" aria-label={`Modifier ${p.title}`}><Pencil className="h-4 w-4" /></button>
                        <button onClick={() => setToDelete(p)} className="rounded-md p-2 text-red-600 hover:bg-red-50" aria-label={`Supprimer ${p.title}`}><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modalOpen} title={editing ? "Modifier l'article" : 'Rédiger un article'} onClose={closeModal} wide>
        <form onSubmit={onSubmit} className="space-y-5" noValidate>
          <div>
            <label htmlFor="title" className="label">Titre</label>
            <input id="title" name="title" className="input" value={form.title} onChange={onChange} maxLength={30} required />
            <p className="mt-1 text-xs text-slate-500">{form.title.length}/30 caractères</p>
          </div>
          <div>
            <label htmlFor="excerpt" className="label">Introduction / résumé (facultatif, 80 caractères maximum)</label>
            <textarea id="excerpt" name="excerpt" rows={2} className="input" value={form.excerpt} onChange={onChange} maxLength={80} placeholder="Affiché dans la liste des actualités. Généré automatiquement si vide." />
            <p className="mt-1 text-xs text-slate-500">{form.excerpt.length}/80 caractères</p>
          </div>
          <div>
            <label htmlFor="content" className="label">Contenu</label>
            <textarea id="content" name="content" rows={10} className="input" value={form.content} onChange={onChange} required />
            <p className="mt-1 text-xs text-slate-500">Séparez les paragraphes par une ligne vide.</p>
          </div>
          <ImageUploader currentUrl={editing?.image_url} selectedUrl={selectedImageUrl} file={file} onFileChange={setFile} onUrlChange={setSelectedImageUrl} onKeep={() => setImageRemoved(false)} removed={imageRemoved} onRemove={() => setImageRemoved(true)} />
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input type="checkbox" name="published" checked={form.published} onChange={onChange} className="h-4 w-4 rounded border-slate-300 text-navy-700" />
            Publier immédiatement (sinon enregistré en brouillon)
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
        title="Supprimer cet article ?"
        message={`« ${toDelete?.title ?? ''} » sera définitivement supprimé, ainsi que son image.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
