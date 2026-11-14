import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const links = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/a-propos', label: 'À propos' },
  { to: '/actions', label: 'Actions' },
  { to: '/prix-therese-ndelela', label: 'Prix Thérèse Ndelela' },
  { to: '/actualites', label: 'Actualités' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const linkClass = ({ isActive }) =>
    `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
      isActive ? 'bg-navy-50 text-navy-700' : 'text-slate-700 hover:bg-mist hover:text-navy-700'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav className="container-page flex h-[72px] items-center justify-between" aria-label="Navigation principale">
        <Link to="/" aria-label="Fondation Musau - Accueil" className="shrink-0">
          <img src="/logo.jpeg" alt="Musau Foundation - Handicap's Helping Hands" className="h-16 w-auto" />
        </Link>

        <div className="hidden items-center gap-1 xl:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
          <Link to="/don" className="btn-accent ml-3 !py-2">
            Faire un don
          </Link>
        </div>

        <button
          type="button"
          className="rounded-md p-2 text-navy-800 hover:bg-mist xl:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t border-slate-200 bg-white xl:hidden">
          <div className="container-page flex flex-col gap-1 py-4">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
                {l.label}
              </NavLink>
            ))}
            <Link to="/don" className="btn-accent mt-2">
              Faire un don
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
