import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { FolderKanban, LayoutDashboard, LogOut, Mail, Menu, Newspaper, X, ExternalLink, FileText, CalendarDays, Tv } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const items = [
  { to: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/admin/contenus', label: 'Contenus du site', icon: FileText },
  { to: '/admin/projets', label: 'Projets', icon: FolderKanban },
  { to: '/admin/actualites', label: 'Actualités', icon: Newspaper },
  { to: '/admin/evenements', label: 'Événements', icon: CalendarDays },
  { to: '/admin/videos', label: 'Musau TV', icon: Tv },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
];

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
      isActive ? 'bg-sun-500 text-navy-900' : 'text-navy-100 hover:bg-navy-800'
    }`;

  const sidebar = (
    <div className="flex h-full flex-col bg-navy-900 p-4">
      <Link to="/admin" className="mb-6 block rounded-xl bg-white p-2" aria-label="Administration Fondation Musau">
        <img src="/logo.jpeg" alt="Fondation Musau" className="mx-auto h-16 w-auto" />
      </Link>
      <nav className="flex-1 space-y-1" aria-label="Navigation administration">
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={linkClass} onClick={() => setOpen(false)}>
            <Icon className="h-5 w-5" aria-hidden="true" /> {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-navy-800 pt-4">
        <p className="truncate px-2 text-xs text-navy-200">{profile?.email}</p>
        <Link to="/" className="mt-3 flex items-center gap-2 px-2 text-sm text-navy-100 hover:text-white">
          <ExternalLink className="h-4 w-4" aria-hidden="true" /> Voir le site
        </Link>
        <button onClick={handleSignOut} className="mt-2 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-navy-100 hover:bg-navy-800 hover:text-white">
          <LogOut className="h-4 w-4" aria-hidden="true" /> Se déconnecter
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-mist lg:flex">
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="fixed inset-y-0 w-64">{sidebar}</div>
      </aside>

      <div className="sticky top-0 z-30 flex items-center justify-between bg-navy-900 px-4 py-3 text-white lg:hidden">
        <span className="font-display text-lg font-extrabold">Musau <span className="text-sun-400">Admin</span></span>
        <button onClick={() => setOpen(true)} aria-label="Ouvrir le menu" className="rounded-md p-2 hover:bg-navy-800">
          <Menu className="h-6 w-6" />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-64">
            <button onClick={() => setOpen(false)} aria-label="Fermer le menu" className="absolute right-2 top-2 z-10 rounded-md p-2 text-white hover:bg-navy-800">
              <X className="h-5 w-5" />
            </button>
            {sidebar}
          </div>
        </div>
      )}

      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-10">
        <Outlet />
      </main>
    </div>
  );
}
