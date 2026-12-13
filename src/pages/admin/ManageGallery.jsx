import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ExternalLink, ImagePlus, Link2, Loader2, Trash2, Upload } from 'lucide-react';
import { deleteImageByUrl, listStoredImages, supabase, uploadImage } from '../../lib/supabaseClient';
import { errorMessage } from '../../lib/utils';
import ConfirmDialog from '../../components/ConfirmDialog';
import Modal from '../../components/Modal';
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
  const [chooserOpen, setChooserOpen] = useState(false);
  const [storedImages, setStoredImages] = useState([]);
  const [loadingStoredImages, setLoadingStoredImages] = useState(false);
  const [storedImagesError, setStoredImagesError] = useState('');
  const [imageSearch, setImageSearch] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [addingUrl, setAddingUrl] = useState(false);
  const [chooserError, setChooserError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const inputRef = useRef(null);
  const storedImagesLoaded = useRef(false);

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

  useEffect(() => {
    if (!chooserOpen || storedImagesLoaded.current || storedImagesError) return;
    storedImagesLoaded.current = true;
    setLoadingStoredImages(true);
    listStoredImages()
      .then(setStoredImages)
      .catch((err) => {
        storedImagesLoaded.current = false;
        setStoredImagesError(errorMessage(err, 'Impossible de charger les images déjà stockées.'));
      })
      .finally(() => setLoadingStoredImages(false));
  }, [chooserOpen, storedImagesError]);

  const addPhotoUrl = async (url) => {
    setAddingUrl(true);
    setChooserError('');
    setNotice('');
    try {
      const nextPos = photos.reduce((max, photo) => Math.max(max, photo.position), 0) + 1;
      const { data, error: err } = await supabase
        .from('gallery_photos')
        .insert({ gallery: current.key, image_url: url, position: nextPos })
        .select()
        .single();
      if (err) throw err;
      setPhotos((list) => [...list, data]);
      setNotice('Photo ajoutée à la galerie.');
      setChooserOpen(false);
    } catch (err) {
      setChooserError(errorMessage(err, "La photo n'a pas pu être ajoutée."));
    } finally {
      setAddingUrl(false);
    }
  };

  const addExternalUrl = () => {
    let parsed;
    try {
      parsed = new URL(externalUrl.trim());
    } catch {
      setChooserError('Saisissez une URL complète et valide commençant par https://.');
      return;
    }
    if (!['https:', 'http:'].includes(parsed.protocol)) {
      setChooserError('L’URL doit commencer par http:// ou https://.');
      return;
    }
    addPhotoUrl(parsed.href);
  };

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
      setNotice('Photo retirée de la galerie.');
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
          <button onClick={() => { setChooserError(''); setChooserOpen(true); }} className="btn-outline !py-2" disabled={Boolean(uploading)}>
            <ImagePlus className="h-4 w-4" aria-hidden="true" /> Choisir une image
          </button>
          <button type="button" onClick={() => inputRef.current?.click()} className="btn-primary !py-2" disabled={Boolean(uploading)}>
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
        Galerie : <span className="font-semibold text-ink">{current.label}</span>. Le titre et le texte d&apos;introduction se modifient dans{' '}
        <Link to="/admin/contenus?section=prize" className="font-medium text-navy-700 underline">Contenus du site</Link>. JPG, PNG, WEBP ou GIF, 5 Mo maximum par photo.
      </p>

      {notice && <p className="mt-4 rounded-md bg-green-50 p-3 text-sm text-green-800" role="status">{notice}</p>}
      <div className="mt-5">
        {loading && <Spinner />}
        {!loading && error && <ErrorBox message={error} onRetry={load} />}
        {!loading && photos.length === 0 && !error && (
          <EmptyState title="Aucune photo" text="Choisissez une image déjà stockée, collez une URL directe ou téléversez de nouvelles photos.">
            <button onClick={() => { setChooserError(''); setChooserOpen(true); }} className="btn-primary">Choisir une image</button>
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

      <Modal open={chooserOpen} title="Ajouter une photo à la galerie" onClose={() => !addingUrl && setChooserOpen(false)} wide>
        <div className="space-y-5">
          <div>
            <label htmlFor="gallery-image-search" className="label">Images déjà stockées sur le serveur</label>
            <input id="gallery-image-search" className="input" value={imageSearch} onChange={(event) => setImageSearch(event.target.value)} placeholder="Rechercher par nom…" />
            {loadingStoredImages && <p className="mt-3 flex items-center gap-2 text-sm text-slate-600"><Loader2 className="h-4 w-4 animate-spin" /> Chargement des images…</p>}
            {storedImagesError && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{storedImagesError}</p>}
            {!loadingStoredImages && !storedImagesError && storedImages.length === 0 && <p className="mt-3 text-sm text-slate-600">Aucune image disponible dans le stockage.</p>}
            {storedImagesError && <button type="button" className="mt-2 text-sm font-semibold text-navy-700 hover:underline" onClick={() => setStoredImagesError('')}>Réessayer</button>}
            {storedImages.length > 0 && (
              <div className="mt-3 grid max-h-80 grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3 md:grid-cols-4">
                {storedImages.filter((image) => image.path.toLowerCase().includes(imageSearch.trim().toLowerCase())).map((image) => (
                  <button key={image.path} type="button" onClick={() => addPhotoUrl(image.url)} disabled={addingUrl} className="overflow-hidden rounded-lg border border-slate-200 text-left hover:border-navy-500 disabled:opacity-50" title={`Ajouter ${image.path}`}>
                    <span className="flex h-24 items-center justify-center bg-mist"><img src={image.url} alt="" loading="lazy" className="h-full w-full object-contain p-1" /></span>
                    <span className="block truncate px-2 py-1.5 text-xs text-slate-700">{image.path}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          {chooserError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{chooserError}</p>}
          <div className="border-t border-slate-200 pt-4">
            <label htmlFor="gallery-external-url" className="label">Ou utiliser une URL directe d’image (Facebook, autre site…)</label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input id="gallery-external-url" type="url" className="input" value={externalUrl} onChange={(event) => { setExternalUrl(event.target.value); setChooserError(''); }} placeholder="https://…" />
              <button type="button" className="btn-primary shrink-0" onClick={addExternalUrl} disabled={addingUrl}>
                {addingUrl ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Link2 className="h-4 w-4" aria-hidden="true" />}
                Utiliser cette URL
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-500">Collez le lien direct du fichier image, pas l’adresse d’une publication. L’image doit être publique ; elle ne sera pas copiée sur le serveur.</p>
          </div>
        </div>
      </Modal>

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
