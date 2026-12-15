import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteContent } from '../hooks/useSiteContent';
import EditShortcut from './EditShortcut';
import Watermark from './Watermark';
import { Spinner } from './Spinner';
import SiteLogo from './SiteLogo';

export default function FounderSection() {
  const { content, loading } = useSiteContent('founder');

  if (loading) {
    return (
      <section className="bg-sun-100 py-16">
        <Spinner />
      </section>
    );
  }
  if (!content) return null;

  const paragraphs = (content.content || '').split(/\n{2,}/).filter(Boolean);
  const introduction = paragraphs[0] || content.founder_text || '';
  const preview = introduction.length > 260 ? `${introduction.slice(0, 257).trimEnd()}…` : introduction;

  return (
    <section className="relative overflow-hidden bg-sun-100 py-16 sm:py-20" aria-labelledby="fondatrice-titre">
      <Watermark tone="dark" />
      <div className="container-page relative grid items-center gap-10 lg:grid-cols-5 lg:gap-14">
        <div className="lg:col-span-2">
          <div className="mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-lg lg:max-w-none">
            {content.image_url ? (
              <img src={content.image_url} alt={content.title} className="h-full w-full bg-white object-contain p-3" />
            ) : (
              <div className="flex h-full items-center justify-center p-8">
                <SiteLogo alt="Logo Fondation Musau" className="w-full opacity-90" />
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-3">
          <EditShortcut section="founder" className="mb-4" />
          <h2 id="fondatrice-titre" className="text-3xl font-extrabold leading-tight text-navy-800 sm:text-4xl">
            {content.title}
          </h2>
          {content.subtitle && <p className="mt-2 text-lg font-medium text-sun-600">{content.subtitle}</p>}
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-slate-700">{preview}</p>
          <Link to="/maman-nathalie" className="btn-primary mt-6">
            Voir plus <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
