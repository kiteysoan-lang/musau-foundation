import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import { useSiteContent } from '../hooks/useSiteContent';
import EditShortcut from '../components/EditShortcut';
import PageHeader from '../components/PageHeader';
import { Spinner } from '../components/Spinner';
import SiteLogo from '../components/SiteLogo';

export default function FounderStory() {
  const { content, loading } = useSiteContent('founder');
  if (loading) return <Spinner className="min-h-[60vh]" />;

  const paragraphs = (content.content || '').split(/\n{2,}/).filter(Boolean);

  return (
    <>
      <PageHeader title={content.title} subtitle={content.subtitle} editSection="founder" />

      <article className="py-12 sm:py-16">
        <div className="container-page">
          <div className="mb-8 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-sun-700">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
            Portrait et parcours
          </div>
          <div className="grid items-start gap-10 lg:grid-cols-5 lg:gap-14">
            <div className="space-y-5 text-lg leading-relaxed text-slate-700 lg:col-span-3">
              <EditShortcut section="founder" className="mb-2" />
              {paragraphs.map((paragraph, index) => (
                <p key={index} className={index === 0 ? 'font-display text-xl font-semibold text-navy-800 sm:text-2xl' : ''}>
                  {paragraph}
                </p>
              ))}
              {content.quote && (
                <blockquote className="border-l-4 border-sun-500 pl-5 font-display text-xl font-bold leading-snug text-navy-800">
                  {content.quote}
                </blockquote>
              )}
            </div>

            <aside className="lg:sticky lg:top-24 lg:col-span-2">
              <div className="overflow-hidden rounded-2xl bg-sun-50 shadow-sm">
                {content.image_url ? (
                  <img src={content.image_url} alt={content.title} className="aspect-[4/5] w-full bg-white object-contain p-3" />
                ) : (
                  <div className="flex aspect-[4/5] items-center justify-center bg-white p-8">
                    <SiteLogo alt="Logo Fondation Musau" className="w-full object-contain opacity-90" />
                  </div>
                )}
                <div className="p-6">
                  <h2 className="text-xl font-extrabold text-navy-800">{content.title}</h2>
                  {content.subtitle && <p className="mt-1 text-sm font-medium text-sun-700">{content.subtitle}</p>}
                </div>
              </div>
            </aside>
          </div>

          <div className="mt-12 flex flex-wrap gap-3 border-t border-slate-200 pt-7">
            <Link to="/a-propos" className="btn-outline">Découvrir la Fondation</Link>
            <Link to="/actions" className="btn-primary">
              Voir nos actions <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </article>
    </>
  );
}
