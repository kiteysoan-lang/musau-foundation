import { Link } from 'react-router-dom';
import { Eye, Flag, HeartHandshake, Scale, ShieldCheck } from 'lucide-react';
import PageHeader from '../components/PageHeader';

const values = [
  { icon: HeartHandshake, title: 'Compassion', text: "Écouter d'abord, agir ensuite, avec respect pour chaque personne accompagnée." },
  { icon: ShieldCheck, title: 'Transparence', text: 'Rendre compte de chaque don reçu et de son utilisation sur le terrain.' },
  { icon: Scale, title: 'Équité', text: "Servir les plus vulnérables sans distinction d'origine, de religion ou de condition." },
];

export default function About() {
  return (
    <>
      <PageHeader
        title="Une fondation née de l'engagement d'une femme pour sa communauté"
        subtitle="La Fondation Musau ASBL agit en République démocratique du Congo auprès des familles qui n'ont personne vers qui se tourner."
      />

      <section className="py-16">
        <div className="container-page grid gap-12 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <h2 className="text-3xl font-extrabold text-navy-800">Notre histoire</h2>
            <div className="mt-5 space-y-4 text-lg leading-relaxed text-slate-700">
              <p>
                La Fondation Musau est née d'un constat simple : trop de familles congolaises n'ont pas accès aux
                besoins essentiels, à l'école ou à une activité qui leur permette de vivre dignement.
              </p>
              <p>
                Portée par Maman Nathalie Musau, la fondation s'est constituée en association sans but lucratif
                pour structurer ses actions, mobiliser des partenaires et garantir une gestion rigoureuse des
                ressources confiées par ses donateurs.
              </p>
              <p>
                Aujourd'hui, elle conduit des projets d'éducation, de solidarité et d'autonomie économique,
                en lien étroit avec les communautés qui en sont les premières actrices.
              </p>
            </div>
          </div>

          <aside className="lg:col-span-2">
            <div className="rounded-2xl bg-navy-50 p-7">
              <h3 className="text-xl font-bold text-navy-800">Maman Nathalie Musau</h3>
              <p className="text-sm font-medium text-navy-600">Fondatrice</p>
              <p className="mt-4 text-sm leading-relaxed text-slate-700">
                Femme de foi et d'action, Maman Nathalie Musau a consacré son engagement au service des familles
                les plus fragiles. Sa conviction : la dignité se construit en donnant à chacun les moyens d'avancer.
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section className="bg-mist py-16">
        <div className="container-page grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl bg-white p-8">
            <Flag className="h-8 w-8 text-sun-600" aria-hidden="true" />
            <h2 className="mt-4 text-2xl font-extrabold text-navy-800">Notre mission</h2>
            <p className="mt-3 leading-relaxed text-slate-700">
              Améliorer les conditions de vie des familles vulnérables en soutenant l'éducation des enfants,
              l'accompagnement social et la création d'activités génératrices de revenus.
            </p>
          </div>
          <div className="rounded-2xl bg-white p-8">
            <Eye className="h-8 w-8 text-sun-600" aria-hidden="true" />
            <h2 className="mt-4 text-2xl font-extrabold text-navy-800">Notre vision</h2>
            <p className="mt-3 leading-relaxed text-slate-700">
              Une société congolaise où chaque enfant étudie, chaque famille mange à sa faim et chaque
              communauté dispose des moyens de construire son avenir.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container-page">
          <h2 className="text-3xl font-extrabold text-navy-800">Les valeurs qui nous guident</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {values.map(({ icon: Icon, title, text }) => (
              <div key={title} className="border-l-4 border-sun-500 pl-5">
                <Icon className="h-6 w-6 text-navy-700" aria-hidden="true" />
                <h3 className="mt-2 text-xl font-bold text-navy-800">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-700">{text}</p>
              </div>
            ))}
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
