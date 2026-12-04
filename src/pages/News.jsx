import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { errorMessage, formatDate } from '../lib/utils';
import { useSiteContent } from '../hooks/useSiteContent';
import PageHeader from '../components/PageHeader';
import { EmptyState, ErrorBox, Spinner } from '../components/Spinner';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function PostDetail({ slug }) {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      let query = supabase.from('posts').select('*').eq('published', true);
      query = UUID_RE.test(slug) ? query.eq('id', slug) : query.eq('slug', slug);
      const { data, error: err } = await query.maybeSingle();
      if (err) throw err;
      setPost(data);
    } catch (e) {
      setError(errorMessage(e, "Impossible de charger l'article."));
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <section className="py-12">
      <div className="container-page max-w-3xl">
        <Link to="/actualites" className="inline-flex items-center gap-2 text-sm font-semibold text-navy-700 hover:text-navy-900">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Toutes les actualités
        </Link>
        {loading && <Spinner />}
        {!loading && error && <div className="mt-6"><ErrorBox message={error} onRetry={load} /></div>}
        {!loading && !error && !post && (
          <div className="mt-6"><EmptyState title="Article introuvable" text="Cet article n'existe pas ou a été retiré." /></div>
        )}
        {!loading && post && (
          <article className="mt-6">
            <p className="text-sm text-slate-500">{formatDate(post.created_at)}</p>
            <h1 className="mt-2 text-4xl font-extrabold leading-tight text-navy-800 sm:text-5xl">{post.title}</h1>
            {post.image_url && (
              <img src={post.image_url} alt={post.title} className="mt-8 w-full rounded-2xl bg-navy-50 object-contain" />
            )}
            <div className="mt-8 space-y-5 text-lg leading-relaxed text-slate-800">
              {post.content.split(/\n{2,}/).map((para, i) => (
                <p key={i} className="whitespace-pre-line">{para}</p>
              ))}
            </div>
          </article>
        )}
      </div>
    </section>
  );
}

function PostList() {
  const { content: hd } = useSiteContent('headers');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data, error: err } = await supabase
        .from('posts')
        .select('id, title, slug, excerpt, image_url, created_at')
        .eq('published', true)
        .order('created_at', { ascending: false });
      if (err) throw err;
      setPosts(data || []);
    } catch (e) {
      setError(errorMessage(e, 'Impossible de charger les actualités.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <PageHeader title={hd.news_title} subtitle={hd.news_subtitle} editSection="headers" />
      <section className="py-12">
        <div className="container-page">
          {loading && <Spinner />}
          {!loading && error && <ErrorBox message={error} onRetry={load} />}
          {!loading && !error && posts.length === 0 && (
            <EmptyState title="Aucun article pour le moment" text="Nos premières actualités seront publiées très prochainement." />
          )}
          {!loading && !error && posts.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <Link
                  key={post.id}
                  to={`/actualites/${post.slug || post.id}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white hover:border-navy-300"
                >
                  <div className="aspect-[16/10] bg-navy-50">
                    {post.image_url && <img src={post.image_url} alt="" loading="lazy" className="h-full w-full bg-white object-contain p-2" />}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-xs text-slate-500">{formatDate(post.created_at)}</p>
                    <h2 className="mt-1 text-xl font-bold text-navy-800 group-hover:underline">{post.title}</h2>
                    {post.excerpt && <p className="mt-2 line-clamp-3 text-sm text-slate-600">{post.excerpt}</p>}
                    <span className="mt-4 text-sm font-semibold text-navy-700">Lire l'article</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export default function News() {
  const { slug } = useParams();
  return slug ? <PostDetail slug={slug} /> : <PostList />;
}
