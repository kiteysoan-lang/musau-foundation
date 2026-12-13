import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Link2, Loader2, Search, Trash2 } from 'lucide-react';
import Modal from './Modal';
import { listStoredImages } from '../lib/supabaseClient';
import { errorMessage } from '../lib/utils';

export default function ImageUploader({
  currentUrl,
  selectedUrl = null,
  file,
  onFileChange,
  onUrlChange,
  onKeep,
  onRemove,
  removed,
  label = 'Image',
}) {
  const inputRef = useRef(null);
  const imageListLoaded = useRef(false);
  const [preview, setPreview] = useState(null);
  const [chooserOpen, setChooserOpen] = useState(false);
  const [images, setImages] = useState([]);
  const [loadingImages, setLoadingImages] = useState(false);
  const [imagesError, setImagesError] = useState('');
  const [search, setSearch] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [urlError, setUrlError] = useState('');
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (!chooserOpen || imageListLoaded.current || imagesError) return;
    imageListLoaded.current = true;
    setLoadingImages(true);
    listStoredImages()
      .then(setImages)
      .catch((error) => {
        imageListLoaded.current = false;
        setImagesError(errorMessage(error, 'Impossible de charger les images déjà stockées.'));
      })
      .finally(() => setLoadingImages(false));
  }, [chooserOpen, imagesError]);

  const shown = preview || (!removed ? selectedUrl || currentUrl : null);
  const filteredImages = images.filter((image) => image.path.toLowerCase().includes(search.trim().toLowerCase()));

  const selectFile = (nextFile) => {
    onFileChange(nextFile);
    onUrlChange?.(null);
    onKeep?.();
    setImageError(false);
  };

  const selectUrl = (url) => {
    onFileChange(null);
    onUrlChange?.(url);
    onKeep?.();
    setImageError(false);
    setChooserOpen(false);
  };

  const applyExternalUrl = () => {
    let parsed;
    try {
      parsed = new URL(externalUrl.trim());
    } catch {
      setUrlError('Saisissez une URL complète et valide commençant par https://.');
      return;
    }
    if (!['https:', 'http:'].includes(parsed.protocol)) {
      setUrlError('L’URL doit commencer par http:// ou https://.');
      return;
    }
    selectUrl(parsed.href);
  };

  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex h-28 w-40 items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-mist">
          {shown && !imageError ? (
            <img src={shown} alt="Aperçu" onError={() => setImageError(true)} className="h-full w-full object-contain p-1" />
          ) : imageError ? (
            <span className="px-3 text-center text-xs text-red-700">Image non accessible</span>
          ) : (
            <ImagePlus className="h-8 w-8 text-slate-400" aria-hidden="true" />
          )}
        </div>
        <div className="flex flex-col items-start gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(event) => {
              selectFile(event.target.files?.[0] || null);
              event.target.value = '';
            }}
          />
          <button type="button" className="btn-outline !py-2" onClick={() => setChooserOpen(true)}>
            {shown ? "Choisir une autre image" : 'Choisir une image'}
          </button>
          <button type="button" className="text-sm font-semibold text-navy-700 hover:underline" onClick={() => inputRef.current?.click()}>
            Téléverser une nouvelle image
          </button>
          {shown && (
            <button
              type="button"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-red-600 hover:underline"
              onClick={() => {
                selectFile(null);
                if (inputRef.current) inputRef.current.value = '';
                onRemove();
              }}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" /> Retirer l&apos;image
            </button>
          )}
          <p className="text-xs text-slate-500">JPG, PNG, WEBP ou GIF — 5 Mo maximum pour un téléversement.</p>
        </div>
      </div>

      <Modal open={chooserOpen} title="Choisir une image" onClose={() => setChooserOpen(false)} wide>
        <div className="space-y-5">
          <div>
            <label htmlFor="stored-image-search" className="label">Images déjà stockées sur le serveur</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input id="stored-image-search" className="input pl-9" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher par nom…" />
            </div>
            {loadingImages && <p className="mt-3 flex items-center gap-2 text-sm text-slate-600"><Loader2 className="h-4 w-4 animate-spin" /> Chargement des images…</p>}
            {imagesError && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{imagesError}</p>}
            {imagesError && <button type="button" className="mt-2 text-sm font-semibold text-navy-700 hover:underline" onClick={() => setImagesError('')}>Réessayer</button>}
            {!loadingImages && !imagesError && images.length === 0 && <p className="mt-3 text-sm text-slate-600">Aucune image disponible dans le stockage.</p>}
            {!loadingImages && !imagesError && images.length > 0 && filteredImages.length === 0 && <p className="mt-3 text-sm text-slate-600">Aucune image ne correspond à cette recherche.</p>}
            {filteredImages.length > 0 && (
              <div className="mt-3 grid max-h-80 grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3 md:grid-cols-4">
                {filteredImages.map((image) => (
                  <button
                    key={image.path}
                    type="button"
                    onClick={() => selectUrl(image.url)}
                    className="overflow-hidden rounded-lg border border-slate-200 text-left hover:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500"
                    title={`Utiliser ${image.path}`}
                  >
                    <span className="flex h-24 items-center justify-center bg-mist">
                      <img src={image.url} alt="" loading="lazy" className="h-full w-full object-contain p-1" />
                    </span>
                    <span className="block truncate px-2 py-1.5 text-xs text-slate-700">{image.path}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="border-t border-slate-200 pt-4">
            <label htmlFor="external-image-url" className="label">Ou utiliser une URL directe d’image (Facebook, autre site…)</label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="external-image-url"
                type="url"
                className="input"
                value={externalUrl}
                onChange={(event) => { setExternalUrl(event.target.value); setUrlError(''); }}
                placeholder="https://…"
              />
              <button type="button" className="btn-primary shrink-0" onClick={applyExternalUrl}>
                <Link2 className="h-4 w-4" aria-hidden="true" /> Utiliser cette URL
              </button>
            </div>
            {urlError && <p className="mt-2 text-sm text-red-700" role="alert">{urlError}</p>}
            <p className="mt-2 text-xs text-slate-500">
              Collez le lien direct du fichier image, pas l’adresse d’une publication Facebook. L’image doit être publique et son lien durable ; elle ne sera pas copiée sur le serveur.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
