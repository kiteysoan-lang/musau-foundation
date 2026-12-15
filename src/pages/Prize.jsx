import { Link } from 'react-router-dom';
import { HeartHandshake } from 'lucide-react';
import { useSiteContent } from '../hooks/useSiteContent';
import EditShortcut from '../components/EditShortcut';
import PageHeader from '../components/PageHeader';
import PhotoGallery from '../components/PhotoGallery';
import { ErrorBox, Spinner } from '../components/Spinner';
import SiteLogo from '../components/SiteLogo';

export default function Prize({ contentKey = 'prize', showGallery = true }) {
  const { content, loading, error, reload } = useSiteContent(contentKey);
  const fallbackTitle = contentKey === 'prize_nathalie' ? 'Prix Nathalie Musau' : 'Prix Thérèse Ndelela';

  if (loading) {
    return (
      <>
        <PageHeader title={fallbackTitle} />
        <Spinner />
      </>
    );
  }
  if (!content) {
    return (
      <>
        <PageHeader title={fallbackTitle} />
        <div className="container-page py-12"><ErrorBox message={error || 'Contenu indisponible.'} onRetry={reload} /></div>
      </>
    );
  }

  const paragraphs = (content.content || '').split(/\n{2,}/).filter(Boolean);
  const [lead, ...rest] = paragraphs;

  return (
    <>
      <PageHeader title={content.title} subtitle={content.subtitle} />

      <section className="py-14 sm:py-20">
        <div className="container-page">
          <EditShortcut section={contentKey} className="mb-6" />
          <div className="grid items-start gap-10 lg:grid-cols-5 lg:gap-14">
            <div className="lg:col-span-3">
              {lead && <p className="font-display text-2xl font-bold leading-snug text-navy-800 sm:text-3xl">{lead}</p>}
              <div className="mt-6 space-y-4 text-lg leading-relaxed text-slate-700">
                {rest.map((p, i) => (
                  <p key={i} className="whitespace-pre-line">{p}</p>
                ))}
              </div>
              {content.quote && (
                <blockquote className="mt-8 border-l-4 border-sun-500 pl-5 font-display text-xl font-bold leading-snug text-earth-700">
                  {content.quote}
                </blockquote>
              )}
            </div>

            <div className="lg:col-span-2">
              <div className="mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-2xl bg-earth-100 lg:max-w-none">
                {content.image_url ? (
                  <img src={content.image_url} alt={content.title} className="h-full w-full bg-white object-contain p-3" />
                ) : (
                  <div className="flex h-full items-center justify-center p-8">
                    <SiteLogo alt="Logo Fondation Musau" className="w-full opacity-90" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {showGallery && <PhotoGallery galleryKey="prize" title={content.gallery_title} intro={content.gallery_text} />}

      <section className="bg-sun-500">
        <div className="container-page flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-extrabold text-navy-900">{content.cta_title}</h2>
            <p className="mt-2 text-navy-900/80">{content.cta_text}</p>
          </div>
          <Link to="/contact" className="btn bg-navy-900 text-white hover:bg-navy-800">
            <HeartHandshake className="h-5 w-5" aria-hidden="true" /> {content.cta_label}
          </Link>
        </div>
      </section>
    </>
  );
}
