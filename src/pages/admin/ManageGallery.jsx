import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ExternalLink, Loader2, Trash2, Upload } from 'lucide-react';
import { deleteImageByUrl, supabase, uploadImage } from '../../lib/supabaseClient';
import { errorMessage } from '../../lib/utils';
import ConfirmDialog from '../../components/ConfirmDialog';
import { EmptyState, ErrorBox, Spinner } from '../../components/Spinner';

const GALLERIES = [{ key: 'prize', label: 'Prix Thérèse Ndelela', path: '/prix-therese-ndelela' }];

export default function ManageGallery() {
  const [params, setParams] = useSearchParams();
  const requested = params.get('gallery');
  const current = GALLERIES.find((g) => g.key === requested) || GALLERIES[0];

  const [photos, setPhotos] = useState([]);
  const [captions, setCaptions] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [uploading, setUploading] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const inputRef = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data, error: err } = await supabase
        .from('gallery_photos')
        .select('*')
        .eq('gallery', current.key)
        .order('position', { ascending: true })
        .order('created_at', { ascending: true });
      if (err) throw err;
      setPhotos(data || []);
      setCaptions({});
    } catch (e) {
      setError(errorMessage(e, 'Impossible de charger la galerie. La migration 005_gallery.sql a-t-elle été exécutée ?'));
    } finally {
      setLoading(false);
    }
  }, [current.key]);

  useEffect(() => {
    load();
  }, [load]);

  const onFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;
    setError('');
    setNotice('');

    let nextPos = photos.reduce((m, p) => Math.max(m, p.position), 0) + 1;
    let added = 0;
    const failures = [];
    setUploading({ done: 0, total: files.length });

    for (const file of files) {
      try {
        const url = await uploadImage(file, 'gallery');
        const { data, error: err } = await supabase
          .from('gallery_photos')
          .insert({ gallery: current.key, image_url: url, position: nextPos })
          .select()
          .single();
        if (err) {
          await deleteImageByUrl(url);
          throw err;
        }
        nextPos += 1;
        added += 1;
        setPhotos((list) => [...list, data]);
      } catch (err) {
        failures.push(`${file.name} : ${errorMessage(err, 'échec')}`);
      }
      setUploading((u) => ({ ...u, done: u.done + 1 }));
    }

    setUploading(null);
    if (added > 0) setNotice(`${added} photo${added > 1 ? 's' : ''} ajoutée${added > 1 ? 's' : ''}.`);
    if (failures.length > 0) setError(`Certaines photos n'ont pas été ajoutées : ${failures.join(' ; ')}`);
  };

  const saveCaption = async (photo) => {
    const raw = captions[photo.id];
    if (raw === undefined) return;
    const value = raw.trim() || null;
    if (value === (photo.caption || null)) return;
    setBusyId(photo.id);
    try {
      const { error: err } = await supabase.from('gallery_photos').update({ caption: value }).eq('id', photo.id);
      if (err) throw err;
      setPhotos((list) => list.map((p) => (p.id === photo.id ? { ...p, caption: value } : p)));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const move = async (index, dir) => {
    const j = index + dir;
    if (j < 0 || j >= photos.length) return;
    const a = photos[index];
    const b = photos[j];
    setBusyId(a.id);
    try {
      const [r1, r2] = await Promise.all([
        supabase.from('gallery_photos').update({ position: b.position }).eq('id', a.id),
        supabase.from('gallery_photos').update({ position: a.position }).eq('id', b.id),
      ]);
      if (r1.error || r2.error) throw r1.error || r2.error;
      setPhotos((list) => {
        const copy = [...list];
        copy[index] = { ...b, position: a.position };
        copy[j] = { ...a, position: b.position };
        return copy;
      });
    } catch (err) {
      setError(errorMessage(err));
      load();
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const { error: err } = await supabase.from('gallery_photos').delete().eq('id', toDelete.id);
      if (err) throw err;
      await deleteImageByUrl(toDelete.image_url);
      setPhotos((list) => list.filter((p) => p.id !== toDelete.id));
      setNotice('Photo supprimée.');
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
          <h1>Galerie photos</h1>
          <p className="mt-1 text-sm text-slate-600">Ajoutez, légendez et ordonnez les photos affichées en bas de la page.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={current.path} target="_blank" className="btn-outline !py-2">
            Voir sur le site <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </Link>
          <input ref={inputRef} type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={onFiles} />
          <button onClick={() => inputRef.current?.click()} className="btn-primary !py-2" disabled={Boolean(uploading)}>
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Upload className="h-4 w-4" aria-hidden="true" />}
            {uploading ? `Envoi ${uploading.done}/${uploading.total}…` : 'Ajouter des photos'}
          </button>
        </div>
      </div>

      {GALLERIES.length > 1 && (
        <div className="mt-4 flex flex-wrap gap-2" role="tablist">
          {GALLERIES.map((g) => (
            <button key={g.key} role="tab" aria-selected={g.key === current.key} onClick={() => setParams({ gallery: g.key })} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${g.key === current.key ? 'bg-navy-700 text-white' : 'bg-white text-slate-700 hover:bg-navy-100'}`}>
              {g.label}
            </button>
          ))}
        </div>
      )}

      <p className="mt-4 text-sm text-slate-600">
        Galerie : <span className="font-semibold text-ink">{current.label}</span>. Le titre et le texte d'introduction se modifient dans{' '}
        <Link to="/admin/contenus?section=prize" className="font-medium text-navy-700 underline">Contenus du site</Link>. JPG, PNG, WEBP ou GIF, 5 Mo maximum par photo.
      </p>

      {notice && <p className="mt-4 rounded-md bg-green-50 p-3 text-sm text-green-800" role="status">{notice}</p>}
      <div className="mt-5">
        {loading && <Spinner />}
        {!loading && error && <ErrorBox message={error} onRetry={load} />}
        {!loading && photos.length === 0 && !error && (
          <EmptyState title="Aucune photo" text="Sélectionnez une ou plusieurs photos pour créer la galerie.">
            <button onClick={() => inputRef.current?.click()} className="btn-primary">Ajouter des photos</button>
          </EmptyState>
        )}
        {!loading && photos.length > 0 && (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {photos.map((p, i) => (
              <li key={p.id} className="postbox overflow-hidden">
                <div className="relative aspect-[4/3] bg-slate-100">
                  <img src={p.image_url} alt={p.caption || `Photo ${i + 1}`} loading="lazy" className="h-full w-full object-contain p-0.5" />
                  <span className="absolute left-2 top-2 rounded bg-black/60 px-1.5 text-xs font-semibold text-white">{i + 1}</span>
                </div>
                <div className="space-y-2 p-3">
                  <label htmlFor={`cap-${p.id}`} className="sr-only">Légende de la photo {i + 1}</label>
                  <input
                    id={`cap-${p.id}`}
                    className="input !py-1.5"
                    placeholder="Légende (facultatif)"
                    maxLength={200}
                    value={captions[p.id] ?? p.caption ?? ''}
                    onChange={(e) => setCaptions((c) => ({ ...c, [p.id]: e.target.value }))}
                    onBlur={() => saveCaption(p)}
                    onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                  />
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1">
                      <button onClick={() => move(i, -1)} disabled={i === 0 || busyId === p.id} className="rounded border border-slate-300 p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-40" aria-label="Déplacer avant">
                        <ArrowLeft className="h-4 w-4" />
                      </button>
                      <button onClick={() => move(i, 1)} disabled={i === photos.length - 1 || busyId === p.id} className="rounded border border-slate-300 p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-40" aria-label="Déplacer après">
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                    <button onClick={() => setToDelete(p)} className="rounded p-1.5 text-red-600 hover:bg-red-50" aria-label={`Supprimer la photo ${i + 1}`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Supprimer cette photo ?"
        message="La photo sera définitivement retirée de la galerie."
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
