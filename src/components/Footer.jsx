import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Facebook, Instagram, Linkedin } from 'lucide-react';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-navy-900 text-navy-100">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <div className="inline-block rounded-xl bg-white p-2">
            <img src="/logo.jpeg" alt="Musau Foundation - Handicap's Helping Hands" className="h-20 w-auto" />
          </div>
          <p className="mt-4 text-sm leading-relaxed text-navy-200">
            Association sans but lucratif engagée pour la dignité, l'éducation et l'autonomie des familles
            vulnérables en République démocratique du Congo.
          </p>
        </div>

        <div>
          <h3 className="text-base font-bold text-white">Navigation</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link className="hover:text-sun-400" to="/">Accueil</Link></li>
            <li><Link className="hover:text-sun-400" to="/a-propos">À propos</Link></li>
            <li><Link className="hover:text-sun-400" to="/actions">Nos actions</Link></li>
            <li><Link className="hover:text-sun-400" to="/prix-therese-ndelela">Prix Thérèse Ndelela</Link></li>
            <li><Link className="hover:text-sun-400" to="/actualites">Actualités</Link></li>
            <li><Link className="hover:text-sun-400" to="/don">Faire un don</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-base font-bold text-white">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> Kinshasa, République démocratique du Congo</li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 shrink-0" aria-hidden="true" /> +243 000 000 000</li>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 shrink-0" aria-hidden="true" /> contact@fondationmusau.org</li>
          </ul>
        </div>

        <div>
          <h3 className="text-base font-bold text-white">Suivez-nous</h3>
          <div className="mt-4 flex gap-3">
            <a href="#" aria-label="Facebook" className="rounded-full bg-navy-800 p-2.5 hover:bg-sun-500 hover:text-navy-900"><Facebook className="h-5 w-5" /></a>
            <a href="#" aria-label="Instagram" className="rounded-full bg-navy-800 p-2.5 hover:bg-sun-500 hover:text-navy-900"><Instagram className="h-5 w-5" /></a>
            <a href="#" aria-label="LinkedIn" className="rounded-full bg-navy-800 p-2.5 hover:bg-sun-500 hover:text-navy-900"><Linkedin className="h-5 w-5" /></a>
          </div>
          <Link to="/admin/login" className="mt-6 inline-block text-xs text-navy-200 underline hover:text-white">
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
