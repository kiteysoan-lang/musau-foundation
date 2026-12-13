import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Loader2, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSiteStore } from '../../context/SiteContentContext';
import ImageUploader from '../../components/ImageUploader';
import { deleteImageByUrl, supabase, uploadImage } from '../../lib/supabaseClient';
import { errorMessage } from '../../lib/utils';
import { ErrorBox, Spinner } from '../../components/Spinner';

const SLIDES_KEY = 'hero_slides';
const createSlide = () => ({
  id: globalThis.crypto?.randomUUID?.() || `slide-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  title: '',
  badge: '',
  content: '',
  image_url: null,
  _url: null,
  enabled: true,
});

export default function ManageHeroSlides() {
  const { user } = useAuth();
  const { get, setRow, loading: contentLoading } = useSiteStore();
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const savedUrls = useRef(new Set());

  const loadSlides = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data, error: err } = await supabase.from('site_content').select('*').eq('key', SLIDES_KEY).maybeSingle();
      if (err) throw err;
      if (data) {
        const loadedSlides = Array.isArray(data.data?.slides) ? data.data.slides : [];
        savedUrls.current = new Set(loadedSlides.map((slide) => slide.image_url).filter(Boolean));
        setSlides(loadedSlides.map((slide) => ({ ...slide, _file: null, _url: null, _removed: false })));
      } else {
        const legacyHero = get('hero');
        savedUrls.current = new Set([legacyHero.image_url].filter(Boolean));
        setSlides([{
          ...createSlide(),
          title: legacyHero.title,
          content: legacyHero.content,
          image_url: legacyHero.image_url,
        }]);
      }
    } catch (e) {
      setError(errorMessage(e, 'Impossible de charger les diapositives.'));
    } finally {
      setLoading(false);
    }
  }, [get]);

  useEffect(() => {
    if (!contentLoading) loadSlides();
  }, [contentLoading, loadSlides]);

  const updateSlide = (id, patch) => {
    setSlides((items) => items.map((slide) => (slide.id === id ? { ...slide, ...patch } : slide)));
    setNotice('');
  };

  const moveSlide = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= slides.length) return;
    setSlides((items) => {
      const reordered = [...items];
      [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
      return reordered;
    });
    setNotice('');
  };

  const save = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    const invalid = slides.find((slide) => slide.title.trim().length < 3);
    if (invalid) {
      setError('Chaque diapositive doit avoir un titre d’au moins 3 caractères.');
      return;
    }

    setSaving(true);
    const uploadedUrls = [];
    try {
      const savedSlides = [];
      for (const [order, slide] of slides.entries()) {
        let imageUrl = slide._removed ? null : slide.image_url;
        if (slide._file) {
          imageUrl = await uploadImage(slide._file, 'hero-slides');
          uploadedUrls.push(imageUrl);
        } else if (slide._url) imageUrl = slide._url;
        savedSlides.push({
          id: slide.id,
          title: slide.title.trim(),
          badge: slide.badge.trim(),
          content: slide.content.trim(),
          image_url: imageUrl,
          enabled: Boolean(slide.enabled),
          order,
        });
      }

      const { data, error: err } = await supabase.from('site_content').upsert({
        key: SLIDES_KEY,
        data: { slides: savedSlides },
        updated_by: user?.id,
      }, { onConflict: 'key' }).select().single();
      if (err) throw err;

      setRow(data);
      const retainedUrls = new Set(savedSlides.map((slide) => slide.image_url).filter(Boolean));
      const removedUrls = [...savedUrls.current].filter((url) => !retainedUrls.has(url));
      savedUrls.current = retainedUrls;
      await Promise.all(removedUrls.map((url) => deleteImageByUrl(url)));
      setSlides(savedSlides.map((slide) => ({ ...slide, _file: null, _url: null, _removed: false })));
      setNotice('Carrousel enregistré. Les modifications sont visibles sur le site.');
    } catch (e) {
      await Promise.all(uploadedUrls.map((url) => deleteImageByUrl(url)));
      setError(errorMessage(e, 'Le carrousel n’a pas pu être enregistré.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-navy-800">Carrousel de la bannière</h1>
          <p className="mt-1 text-sm text-slate-600">Gérez les diapositives affichées en haut de la page d’accueil.</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setSlides((items) => [...items, createSlide()])}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Ajouter une diapositive
        </button>
      </div>

      {loading && <div className="mt-6"><Spinner /></div>}
      {!loading && error && <div className="mt-5"><ErrorBox message={error} onRetry={loadSlides} /></div>}

      {!loading && (
        <form onSubmit={save} className="mt-6 space-y-5" noValidate>
          {slides.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
              Aucune diapositive. Ajoutez-en une pour afficher le carrousel sur la page d’accueil.
            </p>
          )}
          {slides.map((slide, index) => (
            <section key={slide.id} className="space-y-4 rounded-2xl bg-white p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <h2 className="text-lg font-bold text-navy-800">Diapositive {index + 1}</h2>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" className="btn-outline !px-3 !py-2" onClick={() => moveSlide(index, -1)} disabled={index === 0} aria-label="Monter la diapositive">
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button type="button" className="btn-outline !px-3 !py-2" onClick={() => moveSlide(index, 1)} disabled={index === slides.length - 1} aria-label="Descendre la diapositive">
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <label className="inline-flex items-center gap-2 px-2 text-sm font-medium text-slate-700">
                    <input type="checkbox" checked={slide.enabled} onChange={(event) => updateSlide(slide.id, { enabled: event.target.checked })} className="h-4 w-4 accent-navy-700" />
                    Active
                  </label>
                  <button type="button" className="inline-flex items-center gap-1.5 rounded px-2 py-2 text-sm font-medium text-red-600 hover:bg-red-50" onClick={() => setSlides((items) => items.filter((item) => item.id !== slide.id))}>
                    <Trash2 className="h-4 w-4" aria-hidden="true" /> Supprimer
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor={`slide-title-${slide.id}`} className="label">Titre principal *</label>
                <input id={`slide-title-${slide.id}`} className="input" value={slide.title} onChange={(event) => updateSlide(slide.id, { title: event.target.value })} maxLength={200} required />
              </div>
              <div>
                <label htmlFor={`slide-badge-${slide.id}`} className="label">Badge / date (facultatif)</label>
                <input id={`slide-badge-${slide.id}`} className="input" value={slide.badge} onChange={(event) => updateSlide(slide.id, { badge: event.target.value })} maxLength={80} placeholder="Ex. 5 DÉCEMBRE" />
              </div>
              <div>
                <label htmlFor={`slide-content-${slide.id}`} className="label">Texte descriptif</label>
                <textarea id={`slide-content-${slide.id}`} className="input" rows={3} value={slide.content} onChange={(event) => updateSlide(slide.id, { content: event.target.value })} maxLength={1000} />
              </div>
              <ImageUploader
                label="Image principale"
                currentUrl={slide.image_url}
                selectedUrl={slide._url}
                file={slide._file}
                onFileChange={(file) => updateSlide(slide.id, { _file: file, _url: null, _removed: false })}
                onUrlChange={(url) => updateSlide(slide.id, { _url: url })}
                onKeep={() => updateSlide(slide.id, { _removed: false })}
                removed={slide._removed}
                onRemove={() => updateSlide(slide.id, { _file: null, _url: null, _removed: true })}
              />
            </section>
          ))}

          {error && !loading && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
          {notice && <p className="rounded-lg bg-navy-50 p-3 text-sm text-navy-800" role="status">{notice}</p>}
          <div className="flex justify-end">
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {saving ? 'Enregistrement…' : 'Enregistrer le carrousel'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
