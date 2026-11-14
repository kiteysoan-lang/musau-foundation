import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, HeartHandshake, Sprout, Users } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { errorMessage, formatDate } from '../lib/utils';
import ProjectCard from '../components/ProjectCard';
import { ErrorBox, Spinner } from '../components/Spinner';
import FounderSection from '../components/FounderSection';

const pillars = [
  { icon: BookOpen, title: 'Éducation', text: "Faciliter l'accès à l'école et à la formation pour les enfants et les jeunes en situation de précarité." },
  { icon: Users, title: 'Solidarité', text: 'Accompagner les familles vulnérables, en particulier les femmes et les veuves, vers plus de dignité.' },
  { icon: Sprout, title: 'Autonomie', text: "Soutenir des activités génératrices de revenus pour que chaque communauté avance par ses propres forces." },
];

export default function Home() {
  const [projects, setProjects] = useState([]);
  const [posts, setPosts] = useState([]);
  const [stats, setStats] = useState({ projects: 0, done: 0, posts: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [latest, all, done, news, newsCount] = await Promise.all([
        supabase.from('projects').select('*').order('created_at', { ascending: false }).limit(3),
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

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-800 text-white">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-sun-500/20" aria-hidden="true" />
        <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-navy-600/40" aria-hidden="true" />
        <div className="container-page relative grid gap-10 py-16 sm:py-24 lg:grid-cols-5 lg:items-center">
          <div className="lg:col-span-3">
            <h1 className="text-4xl font-extrabold leading-[1.05] sm:text-6xl">
              Chaque famille mérite de se relever debout.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-navy-100">
              La Fondation Musau accompagne les familles vulnérables de République démocratique du Congo
              par l'éducation, la solidarité et le soutien à l'autonomie économique.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/don" className="btn-accent">
                <HeartHandshake className="h-5 w-5" aria-hidden="true" /> Soutenir la fondation
              </Link>
              <Link to="/actions" className="btn border border-white/40 text-white hover:bg-white/10">
                Découvrir nos actions
              </Link>
            </div>
          </div>
          <div className="lg:col-span-2">
            <div className="rounded-2xl bg-white p-5 text-center">
              <img src="/logo.jpeg" alt="Logo Fondation Musau - Handicap's Helping Hands" className="mx-auto w-full max-w-xs" />
            </div>
          </div>
        </div>
      </section>

      {/* Maman Nathalie Musau : photo à gauche, histoire à droite */}
      <FounderSection />

      {/* Chiffres clés (issus de la base de données) */}
      <section className="border-b border-slate-200 bg-white">
        <div className="container-page grid grid-cols-3 divide-x divide-slate-200 py-8 text-center">
          {[
            { v: stats.projects, l: 'Projets menés' },
            { v: stats.done, l: 'Projets réalisés' },
            { v: stats.posts, l: 'Articles publiés' },
          ].map((s) => (
            <div key={s.l} className="px-2">
              <p className="font-display text-4xl font-extrabold text-navy-700 sm:text-5xl">{loading ? '–' : s.v}</p>
              <p className="mt-1 text-xs text-slate-600 sm:text-sm">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Piliers */}
      <section className="bg-mist py-16">
        <div className="container-page">
          <h2 className="max-w-2xl text-3xl font-extrabold text-navy-800 sm:text-4xl">Trois leviers pour changer durablement des vies</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {pillars.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl bg-white p-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-100 text-navy-700">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-xl font-bold text-navy-800">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dernières actions */}
      <section className="py-16">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-3xl font-extrabold text-navy-800 sm:text-4xl">Nos dernières actions</h2>
            <Link to="/actions" className="inline-flex items-center gap-1.5 font-semibold text-navy-700 hover:text-navy-900">
              Toutes les actions <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-8">
            {loading && <Spinner />}
            {!loading && error && <ErrorBox message={error} onRetry={load} />}
            {!loading && !error && projects.length === 0 && (
              <p className="rounded-xl bg-mist p-8 text-center text-slate-600">Les premières actions seront bientôt publiées.</p>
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
        <section className="bg-mist py-16">
          <div className="container-page">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-3xl font-extrabold text-navy-800 sm:text-4xl">À la une</h2>
              <Link to="/actualites" className="inline-flex items-center gap-1.5 font-semibold text-navy-700 hover:text-navy-900">
                Toutes les actualités <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {posts.map((post) => (
                <Link key={post.id} to={`/actualites/${post.slug || post.id}`} className="group flex gap-4 rounded-2xl bg-white p-4 hover:ring-2 hover:ring-navy-200">
                  {post.image_url && <img src={post.image_url} alt="" loading="lazy" className="h-24 w-24 shrink-0 rounded-xl object-cover sm:h-28 sm:w-28" />}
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
      <section className="bg-sun-500">
        <div className="container-page flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-extrabold text-navy-900 sm:text-4xl">Votre don devient une action concrète</h2>
            <p className="mt-3 text-navy-900/80">
              Particuliers, entreprises ou institutions : chaque contribution finance directement nos projets sur le terrain.
            </p>
          </div>
          <Link to="/don" className="btn bg-navy-900 text-white hover:bg-navy-800">
            Je fais un don <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
