import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { CalendarDays, ChevronDown, Heart, Menu, Newspaper, Tv, X } from 'lucide-react';
import InstallAppButton from './InstallAppButton';
import PushNotificationsButton from './PushNotificationsButton';
import SiteLogo from './SiteLogo';

const mainLinks = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/a-propos', label: 'À propos', submenu: true },
  { to: '/actions', label: 'Actions' },
  { to: '/nos-prix', label: 'Nos Prix', submenu: true },
];

const aboutLinks = [
  { to: '/a-propos', label: 'Présentation', hint: 'Notre histoire, notre mission et nos valeurs' },
  { to: '/maman-nathalie', label: 'Maman Nathalie', hint: 'Son histoire et son engagement' },
  { to: '/equipe', label: 'Équipe', hint: 'Les femmes et les hommes de la Fondation' },
];

const prizeLinks = [
  { to: '/prix-nathalie-musau', label: 'Prix Nathalie Musau', hint: 'Découvrir le Prix Nathalie Musau' },
  { to: '/prix-therese-ndelela', label: 'Prix Thérèse Ndelela', hint: 'Honorer les mamans qui ne baissent jamais les bras' },
];

const mediaLinks = [
  { to: '/actualites', label: 'Actualités', hint: 'Articles et nouvelles', icon: Newspaper },
  { to: '/evenements', label: 'Événements à venir', hint: 'Les prochains rendez-vous', icon: CalendarDays },
  { to: '/musau-tv', label: 'Musau TV', hint: 'Nos vidéos YouTube', icon: Tv },
];

const linkClass = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? 'bg-navy-50 text-navy-700' : 'text-slate-700 hover:bg-mist hover:text-navy-700'
  }`;

function MediaMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { pathname } = useLocation();
  const active = mediaLinks.some((l) => pathname.startsWith(l.to));

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
          active || open ? 'bg-navy-50 text-navy-700' : 'text-slate-700 hover:bg-mist hover:text-navy-700'
        }`}
      >
        Médias <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <div role="menu" className="absolute left-0 top-full z-50 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
          {mediaLinks.map(({ to, label, hint, icon: Icon }) => (
            <Link key={to} to={to} role="menuitem" className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-navy-50">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-100 text-navy-700">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-semibold text-navy-800">{label}</span>
                <span className="block text-xs text-slate-500">{hint}</span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function NavigationDropdown({ label, links }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { pathname } = useLocation();
  const active = links.some((link) => pathname === link.to || pathname.startsWith(`${link.to}/`));

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onDown = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={`flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
          active || open ? 'bg-navy-50 text-navy-700' : 'text-slate-700 hover:bg-mist hover:text-navy-700'
        }`}
      >
        {label} <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <div role="menu" className="absolute left-0 top-full z-50 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
          {links.map(({ to, label: linkLabel, hint }) => (
            <Link key={to} to={to} role="menuitem" className="block rounded-lg px-3 py-2.5 hover:bg-navy-50">
                <span className="block text-sm font-semibold text-navy-800">{linkLabel}</span>
              <span className="block text-xs text-slate-500">{hint}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav className="container-page flex h-[72px] items-center justify-between" aria-label="Navigation principale">
        <Link to="/" aria-label="Fondation Musau - Accueil" className="shrink-0">
          <SiteLogo alt="Musau Foundation - Handicap's Helping Hands" className="h-16 w-auto" />
        </Link>

        <div className="hidden items-center gap-1 xl:flex">
          {mainLinks.map((l) => l.submenu ? (
            <NavigationDropdown key={l.to} label={l.label} links={l.to === '/nos-prix' ? prizeLinks : aboutLinks} />
          ) : (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
          <MediaMenu />
          <NavLink to="/contact" className={linkClass}>Contact</NavLink>
          <Link to="/don" className="btn-donate ml-3 !py-2.5">
            <Heart className="h-4 w-4" fill="currentColor" aria-hidden="true" /> Faire un don
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <InstallAppButton />
          <PushNotificationsButton />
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
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="max-h-[80vh] overflow-y-auto border-t border-slate-200 bg-white xl:hidden">
          <div className="container-page flex flex-col gap-1 py-4">
            {mainLinks.map((l) => l.submenu ? (
              <div key={l.to}>
                <p className="mt-2 px-3 text-xs font-semibold text-slate-500">{l.label}</p>
                {(l.to === '/nos-prix' ? prizeLinks : aboutLinks).map(({ to, label }) => (
                  <NavLink key={to} to={to} className={linkClass}>
                    <span className="pl-3">{label}</span>
                  </NavLink>
                ))}
              </div>
            ) : (
              <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
                {l.label}
              </NavLink>
            ))}
            <p className="mt-2 px-3 text-xs font-semibold text-slate-500">Médias</p>
            {mediaLinks.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={linkClass}>
                <span className="flex items-center gap-2 pl-3"><Icon className="h-4 w-4" aria-hidden="true" /> {label}</span>
              </NavLink>
            ))}
            <NavLink to="/contact" className={linkClass}>Contact</NavLink>
            <Link to="/don" className="btn-donate mt-3">
              <Heart className="h-4 w-4" fill="currentColor" aria-hidden="true" /> Faire un don
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
