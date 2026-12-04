import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, X, Youtube } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { errorMessage, isHttpUrl } from '../lib/utils';
import { useSiteContent } from '../hooks/useSiteContent';
import EditShortcut from '../components/EditShortcut';
import { ErrorBox, Spinner } from '../components/Spinner';

const thumb = (id, quality = 'hqdefault') => `https://img.youtube.com/vi/${id}/${quality}.jpg`;

function Row({ title, items, onPlay }) {
  const ref = useRef(null);
  const scroll = (dir) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: 'smooth' });

  return (
    <section className="group/row" aria-label={title}>
      <h2 className="px-4 text-lg font-bold sm:px-6 sm:text-xl lg:px-10">{title}</h2>
      <div className="relative mt-2">
        <button
          type="button"
          onClick={() => scroll(-1)}
          aria-label={`Défiler ${title} vers la gauche`}
          className="absolute left-0 top-0 z-10 hidden h-full w-12 items-center justify-center bg-gradient-to-r from-black/80 to-transparent opacity-0 transition group-hover/row:opacity-100 focus-visible:opacity-100 md:flex"
        >
          <ChevronLeft className="h-8 w-8" />
        </button>
        <div ref={ref} className="no-scrollbar flex snap-x gap-3 overflow-x-auto scroll-smooth px-4 pb-6 pt-3 sm:px-6 lg:px-10">
          {items.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => onPlay(v)}
              className="group/card w-56 shrink-0 snap-start text-left transition-transform duration-200 hover:z-10 hover:scale-105 focus-visible:scale-105 sm:w-72"
            >
              <div className="relative aspect-video overflow-hidden rounded-md bg-slate-800">
                <img src={thumb(v.youtube_id)} alt="" loading="lazy" className="h-full w-full bg-black object-contain" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition group-hover/card:opacity-100 group-focus-visible/card:opacity-100">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-black">
                    <Play className="h-6 w-6" fill="currentColor" aria-hidden="true" />
                  </span>
                </div>
              </div>
              <p className="mt-2 line-clamp-2 text-sm font-semibold leading-snug text-slate-100">{v.title}</p>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => scroll(1)}
          aria-label={`Défiler ${title} vers la droite`}
          className="absolute right-0 top-0 z-10 hidden h-full w-12 items-center justify-center bg-gradient-to-l from-black/80 to-transparent opacity-0 transition group-hover/row:opacity-100 focus-visible:opacity-100 md:flex"
        >
          <ChevronRight className="h-8 w-8" />
        </button>
      </div>
    </section>
  );
}

function PlayerModal({ video, onClose }) {
  useEffect(() => {
    if (!video) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [video, onClose]);

  if (!video) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label={video.title}>
      <div className="absolute inset-0" onClick={onClose} />
      <div className="relative w-full max-w-4xl overflow-hidden rounded-xl bg-[#14181F] shadow-2xl">
        <button onClick={onClose} aria-label="Fermer la vidéo" className="absolute right-3 top-3 z-10 rounded-full bg-black/70 p-2 text-white hover:bg-black">
          <X className="h-5 w-5" />
        </button>
        <div className="aspect-video bg-black">
          <iframe
            className="h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${video.youtube_id}?autoplay=1&rel=0`}
            title={video.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </div>
        <div className="max-h-40 overflow-y-auto p-5">
          <h3 className="text-xl font-bold text-white">{video.title}</h3>
          {video.description && <p className="mt-2 whitespace-pre-line text-sm text-slate-300">{video.description}</p>}
        </div>
      </div>
    </div>
  );
}

export default function MusauTv() {
  const { content: c } = useSiteContent('tv');
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [playing, setPlaying] = useState(null);
  const [heroSrc, setHeroSrc] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data, error: err } = await supabase
        .from('videos')
        .select('*')
        .eq('published', true)
        .order('published_at', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false });
      if (err) throw err;
      setVideos(data || []);
    } catch (e) {
      setError(errorMessage(e, 'Impossible de charger les vidéos.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const featured = useMemo(() => videos.find((v) => v.featured) || videos[0] || null, [videos]);

  useEffect(() => {
    setHeroSrc(featured ? thumb(featured.youtube_id, 'maxresdefault') : null);
  }, [featured]);

  const rows = useMemo(() => {
    if (videos.length === 0) return [];
    const result = [{ title: 'Nouveautés', items: videos.slice(0, 12) }];
    const cats = [];
    videos.forEach((v) => {
      if (v.category && v.category !== 'Général' && !cats.includes(v.category)) cats.push(v.category);
    });
    cats.forEach((cat) => result.push({ title: cat, items: videos.filter((v) => v.category === cat) }));
    if (videos.length > 12) result.push({ title: 'Toutes les vidéos', items: videos });
    return result;
  }, [videos]);

  const channelUrl = isHttpUrl(c.channel_url) ? c.channel_url.trim() : null;

  return (
    <div className="bg-[#0B0F14] text-white">
      {/* Billboard */}
      <section className="relative isolate overflow-hidden">
        {heroSrc && (
          <img
            src={heroSrc}
            alt=""
            onError={() => featured && setHeroSrc(thumb(featured.youtube_id))}
            className="absolute inset-0 -z-10 h-full w-full object-contain opacity-60"
          />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0B0F14] via-[#0B0F14]/50 to-transparent" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0B0F14]/90 via-[#0B0F14]/40 to-transparent" />

        <div className="flex min-h-[62vh] flex-col justify-end px-4 pb-12 pt-24 sm:px-6 lg:px-10">
          <EditShortcut section="tv" className="mb-4 self-start" />
          <p className="font-display text-3xl font-extrabold text-sun-500 sm:text-4xl">{c.title}</p>
          {c.subtitle && <p className="mt-1 max-w-xl text-sm text-slate-300 sm:text-base">{c.subtitle}</p>}

          {featured && (
            <div className="mt-8 max-w-2xl">
              <h1 className="text-3xl font-extrabold leading-tight sm:text-5xl">{featured.title}</h1>
              {featured.description && <p className="mt-3 line-clamp-3 text-sm text-slate-200 sm:text-base">{featured.description}</p>}
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            {featured && (
              <button onClick={() => setPlaying(featured)} className="btn bg-white text-black hover:bg-slate-200">
                <Play className="h-5 w-5" fill="currentColor" aria-hidden="true" /> Lecture
              </button>
            )}
            {channelUrl && (
              <a href={channelUrl} target="_blank" rel="noopener noreferrer" className="btn bg-white/20 text-white hover:bg-white/30">
                <Youtube className="h-5 w-5" aria-hidden="true" /> S'abonner sur YouTube
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Rangées style Netflix */}
      <div className="space-y-4 pb-16 pt-2">
        {loading && <Spinner className="text-white" />}
        {!loading && error && (
          <div className="px-4 sm:px-6 lg:px-10"><ErrorBox message={error} onRetry={load} /></div>
        )}
        {!loading && !error && videos.length === 0 && (
          <p className="px-4 py-16 text-center text-slate-300 sm:px-6 lg:px-10">
            Les premières vidéos de Musau TV arrivent bientôt.
          </p>
        )}
        {rows.map((r) => <Row key={r.title} title={r.title} items={r.items} onPlay={setPlaying} />)}
      </div>

      <PlayerModal video={playing} onClose={() => setPlaying(null)} />
    </div>
  );
}
