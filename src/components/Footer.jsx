import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Facebook, Instagram, Linkedin } from 'lucide-react';
import { useSiteContent } from '../hooks/useSiteContent';
import SiteLogo from './SiteLogo';

const isUrl = (v) => typeof v === 'string' && /^https?:\/\//i.test(v.trim());

export default function Footer() {
  const { content: c } = useSiteContent('contact');
  const year = new Date().getFullYear();

  const socials = [
    { key: 'facebook', label: 'Facebook', Icon: Facebook },
    { key: 'instagram', label: 'Instagram', Icon: Instagram },
    { key: 'linkedin', label: 'LinkedIn', Icon: Linkedin },
  ].filter((s) => isUrl(c[s.key]));

  return (
    <footer className="bg-navy-900 text-navy-100">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <div className="inline-block rounded-xl bg-white p-2">
            <SiteLogo alt="Musau Foundation - Handicap's Helping Hands" className="h-20 w-auto" />
          </div>
          <p className="mt-4 text-sm leading-relaxed text-navy-200">{c.footer_text}</p>
        </div>

        <div>
          <h3 className="text-base font-bold text-white">Navigation</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link className="hover:text-sun-400" to="/">Accueil</Link></li>
            <li><Link className="hover:text-sun-400" to="/a-propos">À propos</Link></li>
            <li><Link className="hover:text-sun-400" to="/maman-nathalie">Maman Nathalie</Link></li>
            <li><Link className="hover:text-sun-400" to="/equipe">Équipe</Link></li>
            <li><Link className="hover:text-sun-400" to="/actions">Nos actions</Link></li>
            <li><Link className="hover:text-sun-400" to="/prix-nathalie-musau">Prix Nathalie Musau</Link></li>
            <li><Link className="hover:text-sun-400" to="/prix-therese-ndelela">Prix Thérèse Ndelela</Link></li>
            <li><Link className="hover:text-sun-400" to="/actualites">Actualités</Link></li>
            <li><Link className="hover:text-sun-400" to="/evenements">Événements à venir</Link></li>
            <li><Link className="hover:text-sun-400" to="/musau-tv">Musau TV</Link></li>
            <li><Link className="hover:text-sun-400" to="/don">Faire un don</Link></li>
            <li><Link className="hover:text-sun-400" to="/confidentialite">Politique de confidentialité</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-base font-bold text-white">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm">
            {c.address && <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {c.address}</li>}
            {c.phone && <li className="flex items-center gap-2"><Phone className="h-4 w-4 shrink-0" aria-hidden="true" /> {c.phone}</li>}
            {c.email && <li className="flex items-center gap-2"><Mail className="h-4 w-4 shrink-0" aria-hidden="true" /> <a href={`mailto:${c.email}`} className="hover:text-sun-400">{c.email}</a></li>}
          </ul>
        </div>

        <div>
          {socials.length > 0 && (
            <>
              <h3 className="text-base font-bold text-white">Suivez-nous</h3>
              <div className="mt-4 flex gap-3">
                {socials.map(({ key, label, Icon }) => (
                  <a key={key} href={c[key].trim()} target="_blank" rel="noopener noreferrer" aria-label={label} className="rounded-full bg-navy-800 p-2.5 hover:bg-sun-500 hover:text-navy-900">
                    <Icon className="h-5 w-5" />
                  </a>
                ))}
              </div>
            </>
          )}
          <Link to="/admin/login" className={`${socials.length ? 'mt-6' : ''} inline-block text-xs text-navy-200 underline hover:text-white`}>
            Espace administration
          </Link>
        </div>
      </div>

      <div className="border-t border-navy-800">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-navy-200 sm:flex-row">
          <p>© {year} Fondation Musau ASBL. Tous droits réservés.</p>
          <p>Association sans but lucratif de droit congolais.</p>
        </div>
      </div>
    </footer>
  );
}
