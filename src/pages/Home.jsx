import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, BookOpen, CheckCircle2, FolderKanban, HeartHandshake, Newspaper, ShieldCheck, Sprout, Users } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { errorMessage, formatDate } from '../lib/utils';
import { useSiteContent } from '../hooks/useSiteContent';
import { getLegacyHomeAxes } from '../lib/defaultContent';
import ProjectCard from '../components/ProjectCard';
import EventCard from '../components/EventCard';
import FounderSection from '../components/FounderSection';
import SiteLogo from '../components/SiteLogo';
import EditShortcut from '../components/EditShortcut';
import Watermark from '../components/Watermark';
import HeroSlider from '../components/HeroSlider';
import { ErrorBox, Spinner } from '../components/Spinner';

const axisIcons = [Users, Award, Sprout, HeartHandshake, ShieldCheck, BookOpen];

export default function Home() {
  const { content: hero, loading: siteLoading } = useSiteContent('hero');
  const { content: heroSlides } = useSiteContent('hero_slides');
  const { content: pillars } = useSiteContent('pillars');
  const { content: homeAxes } = useSiteContent('home_axes');
  const { content: prize } = useSiteContent('prize');
  const { content: nathaliePrize } = useSiteContent('prize_nathalie');
  const { content: extra } = useSiteContent('home_extra');

  const [projects, setProjects] = useState([]);
  const [posts, setPosts] = useState([]);
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState({ projects: 0, done: 0, posts: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [latest, all, done, news, newsCount] = await Promise.all([
        supabase.from('projects').select('*').eq('status', 'realise').not('image_url', 'is', null).order('created_at', { ascending: false }).limit(3),
        supabase.from('projects').select('id', { count: 'exact', head: true }),
        supabase.from('projects').select('id', { count: 'exact', head: true }).eq('status', 'realise'),
        supabase.from('posts').select('id, title, slug, excerpt, image_url, created_at').eq('published', true).order('created_at', { ascending: false }).limit(2),
        supabase.from('posts').select('id', { count: 'exact', head: true }).eq('published', true),
      ]);
      [latest, all, done, news, newsCount].forEach((r) => {
        if (r.error) throw r.error;
      });
      setProjects(latest.data || []);
      setPosts(news.data || []);
      setStats({ projects: all.count || 0, done: done.count || 0, posts: newsCount.count || 0 });
    } catch (e) {
      setError(errorMessage(e, 'Impossible de charger les contenus.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Événements à venir : si la table n'existe pas encore, le bloc est simplement masqué
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const { data, error: err } = await supabase
          .from('events')
          .select('*')
          .eq('published', true)
          .gte('starts_at', today.toISOString())
          .order('starts_at', { ascending: true })
          .limit(3);
        if (err) throw err;
        if (active) setEvents(data || []);
      } catch {
        if (active) setEvents([]);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Évite l'affichage furtif du texte par défaut avant l'arrivée des contenus modifiés
  if (siteLoading) return <div className="min-h-[70vh] bg-navy-800" aria-hidden="true" />;

  const statCards = [
    { v: stats.projects, l: 'Projets menés', Icon: FolderKanban },
    { v: stats.done, l: 'Projets réalisés', Icon: CheckCircle2 },
    { v: stats.posts, l: 'Articles publiés', Icon: Newspaper },
  ];
  const axes = Array.isArray(homeAxes.axes)
    ? homeAxes.axes
    : getLegacyHomeAxes(pillars);
  const axesTitle = homeAxes.title || pillars.title;

  return (
    <>
      <HeroSlider
        slides={Array.isArray(heroSlides.slides) ? heroSlides.slides : [{
          id: 'legacy-hero',
          title: hero.title,
          content: hero.content,
          image_url: hero.image_url,
          enabled: true,
        }]}
      />

      {/* Maman Nathalie Musau : photo à gauche, histoire à droite */}
      <FounderSection />

      {/* Chiffres clés : fond coloré + filigranes */}
      <section className="relative overflow-hidden bg-navy-700 text-white">
        <Watermark tone="light" />
        <div className="container-page relative grid grid-cols-3 gap-3 py-10 text-center sm:gap-6 sm:py-14">
          {statCards.map(({ v, l, Icon }) => (
            <div key={l} className="rounded-2xl bg-white/10 px-2 py-5 ring-1 ring-white/15 sm:px-4 sm:py-7">
              <Icon className="mx-auto h-6 w-6 text-sun-400 sm:h-8 sm:w-8" aria-hidden="true" />
              <p className="mt-2 font-display text-4xl font-extrabold sm:text-6xl">{loading ? '–' : v}</p>
              <p className="mt-1 text-xs text-navy-100 sm:text-sm">{l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Axes d’intervention */}
      <section className="relative overflow-hidden bg-navy-50 py-16">
        <Watermark tone="dark" dots={false} />
        <div className="container-page relative">
          <EditShortcut section="home_axes" className="mb-4" />
          <h2 className="max-w-2xl text-3xl font-extrabold text-navy-800 sm:text-4xl">{axesTitle}</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {axes.map((axis, index) => {
              const Icon = axisIcons[index % axisIcons.length];
              return (
                <article key={axis.id || `${axis.title}-${index}`} className="group relative overflow-hidden rounded-2xl border border-navy-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-navy-200 hover:shadow-lg">
                  <span className="absolute -right-3 -top-7 font-display text-8xl font-extrabold leading-none text-navy-50 transition-colors group-hover:text-sun-100" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-sun-100 text-sun-600">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="relative mt-5 text-lg font-bold text-navy-800">{axis.title}</h3>
                  <p className="relative mt-2 text-sm leading-relaxed text-slate-700">{axis.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Prix de la Fondation */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-900 via-navy-800 to-[#245d78] py-16 text-white sm:py-20">
        <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border border-white/10" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-36 left-1/4 h-80 w-80 rounded-full bg-sun-500/10 blur-2xl" aria-hidden="true" />
        <div className="container-page relative">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-[.18em] text-sun-300">Reconnaissance et engagement</p>
              <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">Nos Prix</h2>
            </div>
            <Award className="h-10 w-10 text-sun-300" aria-hidden="true" />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            {[
              { key: 'prize_nathalie', content: nathaliePrize, to: '/prix-nathalie-musau', fallback: 'Un prix pour célébrer l’inclusion et l’autonomie' },
              { key: 'prize', content: prize, to: '/prix-therese-ndelela', fallback: 'Un prix pour honorer les mamans' },
            ].map(({ key, content, to, fallback }) => (
              <article key={key} className="grid overflow-hidden rounded-3xl border border-white/15 bg-white/10 shadow-2xl shadow-black/20 backdrop-blur-sm sm:grid-cols-5">
                <Link to={to} className="group flex min-h-56 items-center justify-center bg-white/5 p-4 sm:col-span-2" aria-label={`Découvrir ${content.title}`}>
                  <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl bg-white/10 sm:aspect-auto sm:h-full">
                    {content.image_url ? (
                      <img src={content.image_url} alt={content.title} loading="lazy" className="h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-[1.03]" />
                    ) : (
                      <SiteLogo alt="Fondation Musau" className="max-h-full max-w-full object-contain p-8" />
                    )}
                  </div>
                </Link>
                <div className="p-6 sm:col-span-3 sm:p-8">
                  <EditShortcut section={key} className="mb-4" />
                  <h3 className="text-2xl font-extrabold leading-tight sm:text-3xl">{content.title}</h3>
                  {content.subtitle && <p className="mt-3 font-semibold text-cyan-100">{content.subtitle}</p>}
                  <p className="mt-4 line-clamp-4 leading-relaxed text-blue-50">
                    {(content.quote || (content.content || '').split(/\n{2,}/)[0] || fallback).trim()}
                  </p>
                  <Link to={to} className="btn-accent mt-6">
                    Découvrir le Prix <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Événements à venir */}
      {events.length > 0 && (
        <section className="relative overflow-hidden bg-earth-100 py-16">
          <Watermark tone="dark" />
          <div className="container-page relative">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-3xl font-extrabold text-navy-800 sm:text-4xl">{extra.events_title}</h2>
              <Link to="/evenements" className="inline-flex items-center gap-1.5 font-semibold text-navy-700 hover:text-navy-900">
                Tous les événements <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {events.map((ev) => <EventCard key={ev.id} event={ev} />)}
            </div>
          </div>
        </section>
      )}

      {/* Dernières actions */}
      <section className="py-16">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-3xl font-extrabold text-navy-800 sm:text-4xl">{extra.actions_title}</h2>
            <Link to="/actions" className="inline-flex items-center gap-1.5 font-semibold text-navy-700 hover:text-navy-900">
              Toutes les actions <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-8">
            {loading && <Spinner />}
            {!loading && error && <ErrorBox message={error} onRetry={load} />}
            {!loading && !error && projects.length === 0 && (
              <p className="rounded-xl bg-mist p-8 text-center text-slate-600">Les projets réalisés avec photos seront bientôt présentés ici.</p>
            )}
            {!loading && !error && projects.length > 0 && (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {projects.map((p) => <ProjectCard key={p.id} project={p} />)}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Actualités */}
      {!loading && !error && posts.length > 0 && (
        <section className="bg-navy-100/60 py-16">
          <div className="container-page">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-3xl font-extrabold text-navy-800 sm:text-4xl">{extra.news_title}</h2>
              <Link to="/actualites" className="inline-flex items-center gap-1.5 font-semibold text-navy-700 hover:text-navy-900">
                Toutes les actualités <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {posts.map((post) => (
                <Link key={post.id} to={`/actualites/${post.slug || post.id}`} className="group flex gap-4 rounded-2xl bg-white p-4 hover:ring-2 hover:ring-navy-200">
                  {post.image_url && <span className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-navy-50 sm:h-28 sm:w-28"><img src={post.image_url} alt="" loading="lazy" className="h-full w-full object-contain p-1" /></span>}
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">{formatDate(post.created_at)}</p>
                    <h3 className="mt-1 text-lg font-bold text-navy-800 group-hover:underline">{post.title}</h3>
                    {post.excerpt && <p className="mt-1 line-clamp-2 text-sm text-slate-600">{post.excerpt}</p>}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Appel au don */}
      <section className="relative overflow-hidden bg-sun-500">
        <Watermark tone="dark" />
        <div className="container-page relative flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <EditShortcut section="home_extra" className="mb-3 !bg-navy-900 !text-white" />
            <h2 className="text-3xl font-extrabold text-navy-900 sm:text-4xl">{extra.cta_title}</h2>
            <p className="mt-3 text-navy-900/80">{extra.cta_text}</p>
          </div>
          <Link to="/don" className="btn bg-navy-900 text-white hover:bg-navy-800">
            {extra.cta_label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
