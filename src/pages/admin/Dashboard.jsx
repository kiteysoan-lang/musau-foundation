import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, CalendarDays, CheckCircle2, Circle, FolderKanban, Loader2, Mail, Newspaper, PenLine, Plus, RefreshCw, Tv,
} from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { errorMessage, formatDate, formatTime, slugify, timeAgo } from '../../lib/utils';
import { DEFAULT_CONTENT } from '../../lib/defaultContent';
import { useAuth } from '../../context/AuthContext';
import { useSiteStore } from '../../context/SiteContentContext';
import Watermark from '../../components/Watermark';
import { ErrorBox, Spinner } from '../../components/Spinner';

const localKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function Box({ title, action, children, className = '' }) {
  return (
    <section className={`postbox ${className}`}>
      <h2 className="postbox-title">
        <span>{title}</span>
        {action}
      </h2>
      <div className="postbox-body">{children}</div>
    </section>
  );
}

function BoxLink({ to, children }) {
  return (
    <Link to={to} className="inline-flex items-center gap-1 text-xs font-medium text-navy-600 hover:underline">
      {children} <ArrowRight className="h-3 w-3" aria-hidden="true" />
    </Link>
  );
}

function Kpi({ to, icon: Icon, value, label, sub, tone }) {
  return (
    <Link to={to} className={`postbox flex items-center justify-between gap-3 border-l-4 p-4 hover:shadow-md ${tone.border}`}>
      <div>
        <p className="font-display text-3xl font-bold leading-none text-slate-800">{value}</p>
        <p className="mt-1.5 text-sm font-medium text-slate-700">{label}</p>
        {sub && <p className="text-xs text-slate-500">{sub}</p>}
      </div>
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${tone.bg}`}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
    </Link>
  );
}

function MessagesChart({ days }) {
  const max = Math.max(1, ...days.map((d) => d.count));
  const total = days.reduce((a, d) => a + d.count, 0);
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <p className="text-sm text-slate-600"><span className="font-display text-2xl font-bold text-slate-800">{total}</span> message{total > 1 ? 's' : ''} sur 30 jours</p>
        <p className="text-xs text-slate-400">max. {max}/jour</p>
      </div>
      <div className="mt-3 flex h-36 items-end gap-[3px] border-b border-slate-200" role="img" aria-label={`${total} messages reçus ces 30 derniers jours`}>
        {days.map((d) => (
          <div key={d.key} className="flex h-full flex-1 items-end" title={`${d.label} : ${d.count} message${d.count > 1 ? 's' : ''}`}>
            <div
              className={`w-full rounded-t-sm ${d.count ? 'bg-navy-600' : 'bg-slate-200'}`}
              style={{ height: d.count ? `${Math.max(8, (d.count / max) * 100)}%` : '3%' }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-slate-500">
        <span>{days[0]?.label}</span>
        <span>Aujourd'hui</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user, profile } = useAuth();
  const { get } = useSiteStore();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [draft, setDraft] = useState({ title: '', content: '' });
  const [draftSaving, setDraftSaving] = useState(false);
  const [draftMsg, setDraftMsg] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const since = new Date();
      since.setDate(since.getDate() - 29);
      since.setHours(0, 0, 0, 0);

      const results = await Promise.allSettled([
        supabase.from('projects').select('id, status'),
        supabase.from('posts').select('id, title, published, created_at').order('created_at', { ascending: false }).limit(300),
        supabase.from('events').select('id, title, starts_at, ends_at, location, published').order('starts_at', { ascending: true }),
        supabase.from('videos').select('id, published'),
        supabase.from('messages').select('id', { count: 'exact', head: true }).eq('is_read', false),
        supabase.from('messages').select('id, name, email, subject, message, is_read, created_at').order('created_at', { ascending: false }).limit(5),
        supabase.from('messages').select('created_at').gte('created_at', since.toISOString()),
      ]);
      const val = (r) => (r.status === 'fulfilled' && !r.value.error ? r.value : null);
      const [pr, po, ev, vi, un, rc, l30] = results.map(val);

      if (!pr && !po && !un) throw new Error('Impossible de lire la base de données.');

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const days = [];
      for (let i = 29; i >= 0; i -= 1) {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() - i);
        days.push({ key: localKey(d), label: d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }), count: 0 });
      }
      const index = Object.fromEntries(days.map((d, i) => [d.key, i]));
      (l30?.data || []).forEach((m) => {
        const k = localKey(new Date(m.created_at));
        if (k in index) days[index[k]].count += 1;
      });

      const upcoming = (ev?.data || []).filter((e) => e.published && new Date(e.ends_at || e.starts_at).getTime() >= today.getTime());

      setData({
        projects: { total: pr?.data?.length ?? 0, ongoing: (pr?.data || []).filter((p) => p.status === 'en_cours').length, done: (pr?.data || []).filter((p) => p.status === 'realise').length },
        posts: { total: po?.data?.length ?? 0, published: (po?.data || []).filter((p) => p.published).length, drafts: (po?.data || []).filter((p) => !p.published).length, recent: (po?.data || []).slice(0, 5) },
        events: { ok: Boolean(ev), upcoming: upcoming.length, next: upcoming.slice(0, 4) },
        videos: { ok: Boolean(vi), total: vi?.data?.length ?? 0, hidden: (vi?.data || []).filter((v) => !v.published).length },
        messages: { unread: un?.count ?? 0, recent: rc?.data || [], days },
      });
    } catch (e) {
      setError(errorMessage(e, 'Impossible de charger le tableau de bord.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Liste « À finaliser » calculée à partir des contenus du site
  const todos = useMemo(() => {
    const d = DEFAULT_CONTENT;
    const donate = get('donate');
    const contact = get('contact');
    return [
      { id: 'donate', label: 'Remplacer les coordonnées de don (Mobile Money, banque)', done: donate.mm1_number !== d.donate.mm1_number && donate.bank_account !== d.donate.bank_account, to: '/admin/contenus?section=donate' },
      { id: 'contact', label: 'Renseigner le téléphone et l\'email officiels', done: contact.phone !== d.contact.phone && contact.email !== d.contact.email, to: '/admin/contenus?section=contact' },
      { id: 'hero', label: 'Configurer le carrousel de la bannière', done: Array.isArray(get('hero_slides').slides) && get('hero_slides').slides.some((slide) => slide.enabled), to: '/admin/banniere' },
      { id: 'axes', label: 'Ajouter les axes de la Fondation', done: Array.isArray(get('home_axes').axes) && get('home_axes').axes.length >= 8, to: '/admin/axes' },
      { id: 'founder', label: 'Ajouter la photo de Maman Nathalie', done: Boolean(get('founder').image_url), to: '/admin/contenus?section=founder' },
      { id: 'nathalie-prize', label: 'Ajouter le visuel du Prix Nathalie Musau', done: Boolean(get('prize_nathalie').image_url), to: '/admin/contenus?section=prize_nathalie' },
      { id: 'prize', label: 'Ajouter la photo de Thérèse Ndelela', done: Boolean(get('prize').image_url), to: '/admin/contenus?section=prize' },
      { id: 'tv', label: 'Renseigner la chaîne YouTube de Musau TV', done: Boolean((get('tv').channel_id || '').trim()), to: '/admin/contenus?section=tv' },
      { id: 'social', label: 'Ajouter au moins un réseau social', done: Boolean(contact.facebook || contact.instagram || contact.linkedin), to: '/admin/contenus?section=contact' },
    ];
  }, [get]);
  const todoDone = todos.filter((t) => t.done).length;

  const saveDraft = async (e) => {
    e.preventDefault();
    setDraftMsg(null);
    if (draft.title.trim().length < 3) return setDraftMsg({ type: 'err', text: 'Le titre doit contenir au moins 3 caractères.' });
    if (draft.content.trim().length < 5) return setDraftMsg({ type: 'err', text: 'Écrivez au moins quelques mots.' });
    setDraftSaving(true);
    try {
      const { error: err } = await supabase.from('posts').insert({
        title: draft.title.trim(),
        slug: `${slugify(draft.title)}-${Date.now().toString(36)}`,
        excerpt: draft.content.trim().slice(0, 160),
        content: draft.content.trim(),
        published: false,
        author_id: user?.id,
      });
      if (err) throw err;
      setDraft({ title: '', content: '' });
      setDraftMsg({ type: 'ok', text: 'Brouillon enregistré.' });
      load();
    } catch (err) {
      setDraftMsg({ type: 'err', text: errorMessage(err, "Le brouillon n'a pas pu être enregistré.") });
    } finally {
      setDraftSaving(false);
    }
  };

  const hour = new Date().getHours();
  const hello = hour >= 18 || hour < 5 ? 'Bonsoir' : 'Bonjour';
  const name = (profile?.full_name || profile?.email || '').split('@')[0];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1>Tableau de bord</h1>
        <button onClick={load} disabled={loading} className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" /> Actualiser
        </button>
      </div>

      {/* Bienvenue */}
      <section className="relative mt-5 overflow-hidden rounded-md bg-navy-700 p-6 text-white">
        <Watermark tone="light" />
        <div className="relative">
          <h2 className="font-sans text-xl font-semibold">{hello}{name ? `, ${name}` : ''} 👋</h2>
          <p className="mt-1 max-w-2xl text-sm text-navy-100">Bienvenue dans l'espace d'administration de la Fondation Musau. Voici quelques raccourcis pour démarrer.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {[
              { to: '/admin/banniere', label: 'Gérer le carrousel', icon: PenLine },
              { to: '/admin/axes', label: 'Gérer les axes', icon: FolderKanban },
              { to: '/admin/actualites?new=1', label: 'Rédiger un article', icon: Newspaper },
              { to: '/admin/projets?new=1', label: 'Ajouter un projet', icon: FolderKanban },
              { to: '/admin/evenements?new=1', label: 'Programmer un événement', icon: CalendarDays },
              { to: '/admin/videos?new=1', label: 'Ajouter une vidéo', icon: Tv },
            ].map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} className="inline-flex items-center gap-2 rounded bg-white/10 px-3 py-2 text-sm font-medium ring-1 ring-white/20 hover:bg-white/20">
                <Icon className="h-4 w-4 text-sun-400" aria-hidden="true" /> {label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {loading && !data && <Spinner />}
      {error && <div className="mt-5"><ErrorBox message={error} onRetry={load} /></div>}

      {data && (
        <>
          {/* Indicateurs */}
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <Kpi to="/admin/projets" icon={FolderKanban} value={data.projects.total} label="Projets" sub={`${data.projects.ongoing} en cours · ${data.projects.done} réalisés`} tone={{ border: 'border-l-navy-600', bg: 'bg-navy-100 text-navy-700' }} />
            <Kpi to="/admin/actualites" icon={Newspaper} value={data.posts.total} label="Articles" sub={`${data.posts.published} publiés · ${data.posts.drafts} brouillon${data.posts.drafts > 1 ? 's' : ''}`} tone={{ border: 'border-l-sun-500', bg: 'bg-sun-100 text-sun-600' }} />
            <Kpi to="/admin/evenements" icon={CalendarDays} value={data.events.ok ? data.events.upcoming : '–'} label="Événements à venir" sub={data.events.ok ? undefined : 'Module non activé'} tone={{ border: 'border-l-earth-500', bg: 'bg-earth-100 text-earth-700' }} />
            <Kpi to="/admin/videos" icon={Tv} value={data.videos.ok ? data.videos.total : '–'} label="Vidéos Musau TV" sub={data.videos.ok ? (data.videos.hidden ? `${data.videos.hidden} masquée(s)` : undefined) : 'Module non activé'} tone={{ border: 'border-l-navy-300', bg: 'bg-navy-50 text-navy-600' }} />
            <Kpi to="/admin/messages" icon={Mail} value={data.messages.unread} label="Messages non lus" tone={{ border: 'border-l-red-500', bg: 'bg-red-100 text-red-700' }} />
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            {/* Colonne gauche */}
            <div className="space-y-5">
              <Box title="Messages reçus (30 jours)" action={<BoxLink to="/admin/messages">Voir tout</BoxLink>}>
                <MessagesChart days={data.messages.days} />
              </Box>

              <Box title="Messages récents" action={data.messages.unread > 0 ? <span className="rounded-full bg-sun-500 px-2 text-xs font-bold text-navy-900">{data.messages.unread} non lu{data.messages.unread > 1 ? 's' : ''}</span> : null}>
                {data.messages.recent.length === 0 ? (
                  <p className="text-sm text-slate-500">Aucun message reçu pour l'instant.</p>
                ) : (
                  <ul className="-my-2 divide-y divide-slate-100">
                    {data.messages.recent.map((m) => (
                      <li key={m.id}>
                        <Link to="/admin/messages" className="flex items-start gap-3 py-3 hover:bg-slate-50">
                          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy-100 text-sm font-bold text-navy-700">{m.name.charAt(0).toUpperCase()}</span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-baseline justify-between gap-2">
                              <span className={`truncate text-sm ${m.is_read ? 'text-slate-700' : 'font-bold text-slate-900'}`}>{m.name}</span>
                              <span className="shrink-0 text-xs text-slate-400">{timeAgo(m.created_at)}</span>
                            </span>
                            <span className="block truncate text-xs text-slate-500">{m.subject || m.message}</span>
                          </span>
                          {!m.is_read && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-sun-500" aria-label="Non lu" />}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Box>

              <Box title="Prochains événements" action={<BoxLink to="/admin/evenements">Gérer</BoxLink>}>
                {!data.events.ok ? (
                  <p className="text-sm text-slate-500">Module non activé : exécutez <code className="rounded bg-slate-100 px-1">004_events_videos.sql</code> dans Supabase.</p>
                ) : data.events.next.length === 0 ? (
                  <p className="text-sm text-slate-500">Aucun événement programmé. <Link to="/admin/evenements?new=1" className="font-medium text-navy-600 underline">Programmer un événement</Link></p>
                ) : (
                  <ul className="space-y-3">
                    {data.events.next.map((e) => (
                      <li key={e.id} className="flex items-center gap-3">
                        <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded bg-navy-700 text-white">
                          <span className="font-display text-base font-bold leading-none">{new Date(e.starts_at).getDate()}</span>
                          <span className="text-[10px] uppercase">{new Date(e.starts_at).toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '')}</span>
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-slate-800">{e.title}</span>
                          <span className="block truncate text-xs text-slate-500">{formatTime(e.starts_at)}{e.location ? ` · ${e.location}` : ''}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </Box>
            </div>

            {/* Colonne droite */}
            <div className="space-y-5">
              <Box title="À finaliser" action={<span className="text-xs font-medium text-slate-500">{todoDone}/{todos.length}</span>}>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={todoDone} aria-valuemin={0} aria-valuemax={todos.length} aria-label="Avancement de la configuration">
                  <div className="h-full rounded-full bg-sun-500 transition-all" style={{ width: `${(todoDone / todos.length) * 100}%` }} />
                </div>
                <ul className="mt-3 space-y-1">
                  {todos.map((t) => (
                    <li key={t.id}>
                      <Link to={t.to} className={`flex items-center gap-2 rounded px-1 py-1.5 text-sm hover:bg-slate-50 ${t.done ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                        {t.done ? <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600" aria-hidden="true" /> : <Circle className="h-4 w-4 shrink-0 text-slate-300" aria-hidden="true" />}
                        {t.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </Box>

              <Box title="Brouillon rapide">
                <form onSubmit={saveDraft} className="space-y-3" noValidate>
                  <div>
                    <label htmlFor="qd-title" className="label">Titre</label>
                    <input id="qd-title" className="input" value={draft.title} onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))} maxLength={200} />
                  </div>
                  <div>
                    <label htmlFor="qd-content" className="label">Contenu</label>
                    <textarea id="qd-content" rows={4} className="input" value={draft.content} onChange={(e) => setDraft((d) => ({ ...d, content: e.target.value }))} placeholder="Quelques lignes pour ne rien oublier…" />
                  </div>
                  {draftMsg && (
                    <p className={`rounded p-2 text-sm ${draftMsg.type === 'ok' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`} role={draftMsg.type === 'ok' ? 'status' : 'alert'}>{draftMsg.text}</p>
                  )}
                  <button type="submit" className="btn-primary !py-2" disabled={draftSaving}>
                    {draftSaving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
                    Enregistrer le brouillon
                  </button>
                </form>
              </Box>

              <Box title="Derniers articles" action={<BoxLink to="/admin/actualites">Gérer</BoxLink>}>
                {data.posts.recent.length === 0 ? (
                  <p className="text-sm text-slate-500">Aucun article pour l'instant.</p>
                ) : (
                  <ul className="-my-2 divide-y divide-slate-100">
                    {data.posts.recent.map((p) => (
                      <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-slate-800">{p.title}</span>
                          <span className="block text-xs text-slate-500">{formatDate(p.created_at)}</span>
                        </span>
                        <span className={`shrink-0 rounded px-2 py-0.5 text-xs font-semibold ${p.published ? 'bg-green-100 text-green-800' : 'bg-slate-200 text-slate-700'}`}>{p.published ? 'Publié' : 'Brouillon'}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Box>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
