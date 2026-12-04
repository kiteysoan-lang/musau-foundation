import { Link } from 'react-router-dom';
import { Eye, Flag, HeartHandshake, Scale, ShieldCheck } from 'lucide-react';
import { useSiteContent } from '../hooks/useSiteContent';
import PageHeader from '../components/PageHeader';
import { Spinner } from '../components/Spinner';

const valueIcons = [HeartHandshake, ShieldCheck, Scale];

export default function About() {
  const { content: c, loading } = useSiteContent('about');
  if (loading) return <Spinner className="min-h-[60vh]" />;

  const paragraphs = (c.content || '').split(/\n{2,}/).filter(Boolean);

  return (
    <>
      <PageHeader title={c.title} subtitle={c.subtitle} editSection="about" />

      <section className="py-16">
        <div className="container-page grid gap-12 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <h2 className="text-3xl font-extrabold text-navy-800">{c.history_title}</h2>
            <div className="mt-5 space-y-4 text-lg leading-relaxed text-slate-700">
              {paragraphs.map((p, i) => (
                <p key={i} className="whitespace-pre-line">{p}</p>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-2">
            <div className="overflow-hidden rounded-2xl bg-navy-50">
              {c.image_url && <img src={c.image_url} alt={c.founder_name} className="aspect-[4/5] w-full bg-white object-contain p-3" />}
              <div className="p-7">
                <h3 className="text-xl font-bold text-navy-800">{c.founder_name}</h3>
                <p className="text-sm font-medium text-navy-600">{c.founder_role}</p>
                <p className="mt-4 text-sm leading-relaxed text-slate-700">{c.founder_text}</p>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="bg-mist py-16">
        <div className="container-page grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl bg-white p-8">
            <Flag className="h-8 w-8 text-sun-600" aria-hidden="true" />
            <h2 className="mt-4 text-2xl font-extrabold text-navy-800">Notre mission</h2>
            <p className="mt-3 leading-relaxed text-slate-700">{c.mission}</p>
          </div>
          <div className="rounded-2xl bg-white p-8">
            <Eye className="h-8 w-8 text-sun-600" aria-hidden="true" />
            <h2 className="mt-4 text-2xl font-extrabold text-navy-800">Notre vision</h2>
            <p className="mt-3 leading-relaxed text-slate-700">{c.vision}</p>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container-page">
          <h2 className="text-3xl font-extrabold text-navy-800">{c.values_title}</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[1, 2, 3].map((n) => {
              const Icon = valueIcons[n - 1];
              return (
                <div key={n} className="border-l-4 border-sun-500 pl-5">
                  <Icon className="h-6 w-6 text-navy-700" aria-hidden="true" />
                  <h3 className="mt-2 text-xl font-bold text-navy-800">{c[`v${n}_title`]}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700">{c[`v${n}_text`]}</p>
                </div>
              );
            })}
          </div>
          <div className="mt-12 flex flex-wrap gap-3">
            <Link to="/actions" className="btn-primary">Voir nos actions</Link>
            <Link to="/prix-therese-ndelela" className="btn-outline">Le Prix Thérèse Ndelela</Link>
            <Link to="/contact" className="btn-outline">Nous contacter</Link>
          </div>
        </div>
      </section>
    </>
  );
}
