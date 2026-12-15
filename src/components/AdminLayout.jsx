import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Award, CalendarDays, ChevronDown, ChevronsLeft, ChevronsRight, FileText, FolderKanban, HeartHandshake, Home, Images, MessageCircle,
  LayoutDashboard, LogOut, Mail, Menu, Newspaper, PanelsTopLeft, Plus, ShieldCheck, Target, Tv, Users, X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import SiteLogo from './SiteLogo';

const NAV = [
  { group: null, items: [{ to: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, end: true }] },
  {
    group: 'Pages',
    items: [
      { to: '/admin/contenus?section=home_extra', sectionKey: 'home_extra', label: "Accueil : textes et appels à l'action", icon: Home },
      { to: '/admin/contenus?section=write_to_maman', sectionKey: 'write_to_maman', label: 'Bouton « Écrire à Maman »', icon: MessageCircle },
      { to: '/admin/logo', label: 'Logo du portail', icon: Images },
      { to: '/admin/banniere', label: "Accueil : bannière", icon: PanelsTopLeft },
      { to: '/admin/axes', label: "Accueil : axes d’intervention", icon: Target },
      { to: '/admin/contenus?section=about', sectionKey: 'about', label: 'À propos', icon: Users },
      { to: '/admin/equipe', label: 'Équipe', icon: Users },
      { to: '/admin/contenus?section=prize_nathalie', sectionKey: 'prize_nathalie', label: 'Prix Nathalie Musau', icon: Award },
      { to: '/admin/contenus?section=prize', sectionKey: 'prize', label: 'Prix Thérèse Ndelela', icon: Award },
      { to: '/admin/contenus?section=headers', sectionKey: 'headers', label: 'Actions, actualités et événements', icon: FileText },
      { to: '/admin/contenus?section=donate', sectionKey: 'donate', label: 'Faire un don', icon: HeartHandshake },
      { to: '/admin/contenus?section=contact', sectionKey: 'contact', label: 'Contact et pied de page', icon: Mail },
      { to: '/admin/contenus?section=tv', sectionKey: 'tv', label: 'Musau TV', icon: Tv },
      { to: '/confidentialite', label: 'Politique de confidentialité', icon: ShieldCheck, target: '_blank' },
    ],
  },
  {
    group: 'Contenu',
    items: [
      { to: '/admin/projets', label: 'Projets', icon: FolderKanban },
      { to: '/admin/actualites', label: 'Actualités', icon: Newspaper },
      { to: '/admin/evenements', label: 'Événements', icon: CalendarDays },
      { to: '/admin/galerie', label: 'Galerie photos', icon: Images },
      { to: '/admin/videos', label: 'Musau TV', icon: Tv },
    ],
  },
  { group: 'Communication', items: [{ to: '/admin/messages', label: 'Messages', icon: Mail, badge: true }] },
];

const NEW_ITEMS = [
  { to: '/admin/projets?new=1', label: 'Projet', icon: FolderKanban },
  { to: '/admin/actualites?new=1', label: 'Article', icon: Newspaper },
  { to: '/admin/evenements?new=1', label: 'Événement', icon: CalendarDays },
  { to: '/admin/videos?new=1', label: 'Vidéo Musau TV', icon: Tv },
];

function Dropdown({ trigger, children, align = 'left' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { pathname, search } = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [pathname, search]);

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
        className={`flex h-11 items-center gap-1.5 px-3 text-sm hover:bg-navy-800 hover:text-sun-400 ${open ? 'bg-navy-800 text-sun-400' : ''}`}
      >
        {trigger}
      </button>
      {open && (
        <div role="menu" className={`absolute top-full z-50 min-w-[210px] rounded-b-md border border-slate-200 bg-white py-1 text-slate-800 shadow-lg ${align === 'right' ? 'right-0' : 'left-0'}`}>
          {children}
        </div>
      )}
    </div>
  );
}

function SidebarNav({ collapsed, unread, onNavigate }) {
  const location = useLocation();

  return (
    <nav aria-label="Navigation administration" className="py-2">
      {NAV.map((section, i) => (
        <div key={i} className="mb-1">
          {section.group && !collapsed && (
            <p className="px-4 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-wide text-navy-300">{section.group}</p>
          )}
          {section.group && collapsed && <div className="mx-3 my-2 border-t border-navy-800" />}
          {section.items.map(({ to, label, icon: Icon, end, badge, sectionKey, target }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              target={target}
              onClick={onNavigate}
              title={collapsed ? label : undefined}
              className={({ isActive }) => {
                const active = sectionKey
                  ? location.pathname === '/admin/contenus' && new URLSearchParams(location.search).get('section') === sectionKey
                  : isActive;
                return (
                  `relative flex items-center gap-3 border-l-4 py-2.5 text-sm transition-colors ${collapsed ? 'justify-center px-0' : 'px-4'} ${
                    active
                      ? 'border-sun-500 bg-navy-600 font-semibold text-white'
                      : 'border-transparent text-slate-300 hover:bg-navy-800 hover:text-sun-400'
                  }`
                );
              }}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              {!collapsed && <span className="flex-1">{label}</span>}
              {badge && unread > 0 && (
                <span className={`rounded-full bg-sun-500 px-1.5 text-[11px] font-bold leading-5 text-navy-900 ${collapsed ? 'absolute right-2 top-1.5' : ''}`}>
                  {unread}
                </span>
              )}
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  );
}

export default function AdminLayout() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('musau-admin-collapsed') === '1';
    } catch {
      return false;
    }
  });

  const toggleCollapsed = () =>
    setCollapsed((v) => {
      const next = !v;
      try {
        localStorage.setItem('musau-admin-collapsed', next ? '1' : '0');
      } catch {
        /* stockage indisponible */
      }
      return next;
    });

  const refreshUnread = useCallback(async () => {
    try {
      const { count, error } = await supabase.from('messages').select('id', { count: 'exact', head: true }).eq('is_read', false);
      if (!error) setUnread(count || 0);
    } catch {
      /* compteur facultatif */
    }
  }, []);

  useEffect(() => {
    refreshUnread();
    setMobileOpen(false);
  }, [location.pathname, refreshUnread]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  const name = (profile?.full_name || profile?.email || 'Admin').split('@')[0];
  const initial = name.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Barre d'administration */}
      <header className="sticky top-0 z-40 flex h-11 items-center justify-between bg-navy-900 text-slate-200">
        <div className="flex items-center">
          <button type="button" onClick={() => setMobileOpen(true)} aria-label="Ouvrir le menu" className="flex h-11 w-11 items-center justify-center hover:bg-navy-800 md:hidden">
            <Menu className="h-5 w-5" />
          </button>
          <Link to="/" target="_blank" className="flex h-11 items-center gap-2 px-3 text-sm font-semibold hover:bg-navy-800 hover:text-sun-400">
            <Home className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Fondation Musau</span>
          </Link>
          <Dropdown
            trigger={
              <>
                <Plus className="h-4 w-4" aria-hidden="true" /> <span>Nouveau</span>
              </>
            }
          >
            {NEW_ITEMS.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} role="menuitem" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-100">
                <Icon className="h-4 w-4 text-navy-600" aria-hidden="true" /> {label}
              </Link>
            ))}
          </Dropdown>
          <Link to="/admin/messages" className="flex h-11 items-center gap-1.5 px-3 text-sm hover:bg-navy-800 hover:text-sun-400" aria-label={`${unread} message(s) non lu(s)`}>
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span className={`min-w-[1.25rem] rounded-full px-1.5 text-center text-[11px] font-bold leading-5 ${unread > 0 ? 'bg-sun-500 text-navy-900' : 'bg-navy-700 text-slate-300'}`}>{unread}</span>
          </Link>
        </div>

        <Dropdown
          align="right"
          trigger={
            <>
              <span className="hidden sm:inline">Bonjour, <strong className="font-semibold">{name}</strong></span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sun-500 text-xs font-bold text-navy-900">{initial}</span>
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </>
          }
        >
          <div className="border-b border-slate-200 px-4 py-3">
            <p className="text-sm font-semibold">{name}</p>
            <p className="text-xs text-slate-500">{profile?.email}</p>
            <p className="mt-1 inline-block rounded bg-navy-100 px-1.5 text-[11px] font-semibold text-navy-800">Administrateur</p>
          </div>
          <Link to="/" target="_blank" role="menuitem" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-100">
            <Home className="h-4 w-4 text-navy-600" aria-hidden="true" /> Visiter le site
          </Link>
          <button type="button" role="menuitem" onClick={handleSignOut} className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm hover:bg-slate-100">
            <LogOut className="h-4 w-4 text-navy-600" aria-hidden="true" /> Se déconnecter
          </button>
        </Dropdown>
      </header>

      <div className="flex">
        {/* Menu latéral (ordinateur) */}
        <aside className={`hidden shrink-0 transition-[width] duration-200 md:block ${collapsed ? 'w-14' : 'w-56'}`}>
          <div className="sticky top-11 flex h-[calc(100vh-2.75rem)] flex-col overflow-y-auto bg-navy-900">
            {!collapsed && (
              <Link to="/admin" className="m-3 block rounded-md bg-white p-1.5" aria-label="Administration Fondation Musau">
                <SiteLogo alt="Fondation Musau" className="mx-auto h-14 w-auto" />
              </Link>
            )}
            <div className="flex-1"><SidebarNav collapsed={collapsed} unread={unread} /></div>
            <button
              type="button"
              onClick={toggleCollapsed}
              className="flex items-center gap-2 border-t border-navy-800 px-4 py-3 text-xs text-slate-400 hover:bg-navy-800 hover:text-white"
              aria-label={collapsed ? 'Déplier le menu' : 'Réduire le menu'}
            >
              {collapsed ? <ChevronsRight className="mx-auto h-4 w-4" /> : <><ChevronsLeft className="h-4 w-4" /> Réduire le menu</>}
            </button>
          </div>
        </aside>

        {/* Menu latéral (mobile) */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true">
            <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
            <div className="absolute inset-y-0 left-0 w-64 overflow-y-auto bg-navy-900">
              <button onClick={() => setMobileOpen(false)} aria-label="Fermer le menu" className="absolute right-2 top-2 rounded p-2 text-white hover:bg-navy-800">
                <X className="h-5 w-5" />
              </button>
              <Link to="/admin" className="m-3 block w-40 rounded-md bg-white p-1.5">
                <SiteLogo alt="Fondation Musau" className="mx-auto h-14 w-auto" />
              </Link>
              <SidebarNav collapsed={false} unread={unread} onNavigate={() => setMobileOpen(false)} />
            </div>
          </div>
        )}

        <div className="flex min-h-[calc(100vh-2.75rem)] min-w-0 flex-1 flex-col">
          <main className="admin-content flex-1 p-4 sm:p-6 lg:p-8">
            <Outlet />
          </main>
          <footer className="border-t border-slate-200 px-6 py-3 text-xs text-slate-500">
            Fondation Musau ASBL · Espace d'administration
          </footer>
        </div>
      </div>
    </div>
  );
}
