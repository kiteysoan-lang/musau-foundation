import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Images, Settings2, X } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';
import Watermark from './Watermark';

function Lightbox({ photos, index, onClose, onChange }) {
  const touchX = useRef(null);
  const photo = photos[index];

  const prev = useCallback(() => onChange((index - 1 + photos.length) % photos.length), [index, photos.length, onChange]);
  const next = useCallback(() => onChange((index + 1) % photos.length), [index, photos.length, onChange]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose, prev, next]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black/95"
      role="dialog"
      aria-modal="true"
      aria-label="Galerie photos"
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) (dx > 0 ? prev : next)();
        touchX.current = null;
      }}
    >
      <div className="flex items-center justify-between px-4 py-3 text-white">
        <p className="text-sm">{index + 1} / {photos.length}</p>
        <button onClick={onClose} aria-label="Fermer" className="rounded-full p-2 hover:bg-white/10">
          <X className="h-6 w-6" />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-16" onClick={onClose}>
        {photos.length > 1 && (
          <button onClick={(e) => { e.stopPropagation(); prev(); }} aria-label="Photo précédente" className="absolute left-2 z-10 rounded-full bg-white/10 p-2 text-white hover:bg-white/25 sm:left-4">
            <ChevronLeft className="h-7 w-7" />
          </button>
        )}
        <img
          key={photo.id}
          src={photo.image_url}
          alt={photo.caption || `Photo ${index + 1}`}
          onClick={(e) => e.stopPropagation()}
          className="max-h-full max-w-full rounded object-contain"
        />
        {photos.length > 1 && (
          <button onClick={(e) => { e.stopPropagation(); next(); }} aria-label="Photo suivante" className="absolute right-2 z-10 rounded-full bg-white/10 p-2 text-white hover:bg-white/25 sm:right-4">
            <ChevronRight className="h-7 w-7" />
          </button>
        )}
      </div>

      <div className="min-h-[3.5rem] px-4 py-4 text-center text-sm text-slate-200">{photo.caption}</div>
    </div>
  );
}

/** Galerie photo (grille type "masonry" + visionneuse plein écran). Masquée s'il n'y a aucune photo. */
export default function PhotoGallery({ galleryKey, title, intro }) {
  const { isAdmin } = useAuth();
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('gallery_photos')
          .select('id, image_url, caption')
          .eq('gallery', galleryKey)
          .order('position', { ascending: true })
          .order('created_at', { ascending: true });
        if (error) throw error;
        if (active) setPhotos(data || []);
      } catch {
        if (active) setPhotos([]); // table absente : la galerie est simplement masquée
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [galleryKey]);

  const close = useCallback(() => setCurrent(null), []);

  if (loading) return null;
  if (photos.length === 0 && !isAdmin) return null;

  return (
    <section className="relative overflow-hidden bg-earth-100/70 py-14 sm:py-20" aria-labelledby={`galerie-${galleryKey}`}>
      <Watermark tone="dark" />
      <div className="container-page relative">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 id={`galerie-${galleryKey}`} className="text-3xl font-extrabold text-navy-800 sm:text-4xl">{title}</h2>
            {intro && <p className="mt-3 text-slate-700">{intro}</p>}
          </div>
          {isAdmin && (
            <Link to={`/admin/galerie?gallery=${galleryKey}`} className="inline-flex items-center gap-1.5 rounded-full bg-sun-500 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-sun-400">
              <Settings2 className="h-3.5 w-3.5" aria-hidden="true" /> Gérer la galerie
            </Link>
          )}
        </div>

        {photos.length === 0 ? (
          <p className="mt-8 flex items-center gap-3 rounded-xl border border-dashed border-navy-300 bg-white/70 p-6 text-sm text-slate-600">
            <Images className="h-6 w-6 text-navy-500" aria-hidden="true" />
            Aucune photo pour l'instant. Ajoutez-en depuis « Galerie photos » dans l'administration (ce message n'est visible que par vous).
          </p>
        ) : (
          <ul className="mt-8 columns-2 gap-3 sm:gap-4 md:columns-3">
            {photos.map((p, i) => (
              <li key={p.id} className="mb-3 break-inside-avoid sm:mb-4">
                <button
                  type="button"
                  onClick={() => setCurrent(i)}
                  className="group relative block w-full overflow-hidden rounded-lg bg-navy-100"
                  aria-label={p.caption ? `Agrandir : ${p.caption}` : `Agrandir la photo ${i + 1}`}
                >
                  <img src={p.image_url} alt={p.caption || ''} loading="lazy" className="w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                  {p.caption && (
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-left text-xs text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                      {p.caption}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {current !== null && <Lightbox photos={photos} index={current} onClose={close} onChange={setCurrent} />}
    </section>
  );
}
